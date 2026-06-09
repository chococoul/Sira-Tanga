from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, Field
from typing import Optional
import hashlib

from src.database.sql_database import SessionLocal
from src.database.repositories.citizen_reports_repo import citizen_reports_repo
from src.database.repositories.locations_repo_sql import locations_repo
from src.services.nlp_parser_service import nlp_parser_service
from src.database.orm_models import DistrictORM

router = APIRouter(prefix="/api/citizen-reports", tags=["Citizen Reports - UNDP"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()


# ==================== MODÈLES PYDANTIC ====================

class SMSWebhookRequest(BaseModel):
    """Modèle pour recevoir un SMS entrant"""
    phone_number: str = Field(..., description="Numéro de téléphone de l'expéditeur")
    message: str = Field(..., description="Contenu du SMS")
    channel: str = Field(default="sms", description="Canal: sms, ussd, whatsapp")
    language: Optional[str] = Field(default="fr", description="Langue: fr ou bm")


class CitizenReportResponse(BaseModel):
    """Réponse pour un signalement citoyen"""
    id: str
    channel: str
    raw_message: str
    language: str
    parsed_intent: Optional[str]
    parsed_location_text: Optional[str]
    status: str
    confidence_score: float
    created_at: str
    
    class Config:
        from_attributes = True


# ==================== ENDPOINTS ====================

@router.post("/webhook/sms", 
             summary="Recevoir un signalement SMS",
             description="Endpoint webhook pour recevoir les SMS des citoyens")
async def receive_sms_webhook(
    request: SMSWebhookRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Reçoit un SMS d'un citoyen et crée automatiquement un signalement.
    
    Exemples de SMS:
    - "Déchets accumulés rue 305 Banconi"
    - "Caniveau bouché près du marché"
    - "Inondation quartier Hamdallaye"
    """
    
    # 1. Hacher le numéro de téléphone pour la confidentialité
    phone_hash = hashlib.sha256(request.phone_number.encode()).hexdigest()
    
    # 2. Parser le message avec NLP
    parsed_data = await nlp_parser_service.parse_message(request.message, request.language)
    
    if not parsed_data['is_valid']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message incompréhensible. Veuillez être plus précis sur le problème et la localisation."
        )
    
    # 3. Rechercher le district dans la base de données
    district_name = parsed_data.get('district_name')
    district_id = None
    town_id = None
    region_id = None
    coordinates = None
    
    if district_name:
        # ✅ RECHERCHE VIA LE REPOSITORY (plus propre)
        district = await locations_repo.search_district_by_name(db, district_name)
        
        if district:
            district_id = district.id
            town_id = district.town_id
            
            # Récupérer les coordonnées
            if district.lat and district.lon:
                coordinates = {
                    "lat": district.lat,
                    "lon": district.lon
                }
            
            # Récupérer la région via le town
            if district.town_id:
                town = await locations_repo.get_town(db, district.town_id)
                if town and town.region_id:
                    region_id = town.region_id
    # 4. Créer le signalement
    report_data = {
        "channel": request.channel,
        "reporter_phone_hash": phone_hash,
        "raw_message": request.message,
        "language": request.language,
        "parsed_intent": parsed_data['parsed_intent'],
        "parsed_location_text": parsed_data['parsed_location_text'],
        "parsed_coordinates_lat": coordinates['lat'] if coordinates else None,
        "parsed_coordinates_lon": coordinates['lon'] if coordinates else None,
        "confidence_score": parsed_data['confidence_score'],
        "district_id": district_id,
        "town_id": town_id,
        "region_id": region_id,
        "status": "pending"
    }
    
    report = await citizen_reports_repo.create(db, report_data)
    
    return {
        "status": "success",
        "message": "Signalement reçu avec succès",
        "report_id": str(report.id),
        "intent": report.parsed_intent,
        "location": parsed_data['parsed_location_text'],
        "district": district_name,
        "coordinates": coordinates,
        "confidence": report.confidence_score
    }


@router.get("/", 
            summary="Lister tous les signalements citoyens")
async def list_citizen_reports(
    status: Optional[str] = None,
    intent: Optional[str] = None,
    channel: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db)
):
    """Liste les signalements citoyens avec filtres"""
    
    reports = await citizen_reports_repo.get_all(
        db,
        status=status,
        intent=intent,
        channel=channel,
        limit=limit,
        offset=offset
    )
    
    return {
        "total": len(reports),
        "limit": limit,
        "offset": offset,
        "data": reports
    }


@router.get("/{report_id}", 
            summary="Détails d'un signalement")
async def get_citizen_report(
    report_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Récupère les détails d'un signalement spécifique"""
    
    report = await citizen_reports_repo.get_by_id(db, report_id)
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Signalement {report_id} non trouvé"
        )
    
    return report


@router.patch("/{report_id}/status",
              summary="Mettre à jour le statut d'un signalement")
async def update_report_status(
    report_id: str,
    new_status: str,
    alert_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Met à jour le statut d'un signalement (pending → converted → dismissed)"""
    
    report = await citizen_reports_repo.update_status(
        db,
        report_id,
        new_status,
        alert_id
    )
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Signalement {report_id} non trouvé"
        )
    
    return {"status": "success", "report": report}


@router.get("/stats/dashboard",
            summary="Statistiques pour le dashboard")
async def get_citizen_reports_stats(
    db: AsyncSession = Depends(get_db)
):
    """Statistiques des signalements pour le dashboard"""
    
    stats = await citizen_reports_repo.get_stats(db)
    
    return stats

@router.post("/{report_id}/convert-to-alert",
             summary="Convertir un signalement citoyen en alerte",
             description="Valide un signalement et crée une alerte officielle")
async def convert_to_alert(
    report_id: str,
    db: AsyncSession = Depends(get_db)
):
    # 1. Récupérer le signalement
    report = await citizen_reports_repo.get_by_id(db, report_id)
    if not report:
        raise HTTPException(404, "Signalement non trouvé")
    
    if report.status != "pending":
        raise HTTPException(400, "Ce signalement a déjà été traité")
    
    # 2. Déterminer la sévérité basée sur le confidence score
    severity_mapping = {
        (0.8, 1.0): "critical",
        (0.6, 0.8): "high",
        (0.4, 0.6): "medium",
        (0.0, 0.4): "low"
    }
    
    severity = "medium"  # default
    for (min_score, max_score), sev in severity_mapping.items():
        if min_score <= report.confidence_score < max_score:
            severity = sev
            break
    
    # 3. Créer un titre plus descriptif
    intent_labels = {
        "waste": "Déchets",
        "flood": "Inondation", 
        "security": "Sécurité",
        "infrastructure": "Infrastructure"
    }
    intent_label = intent_labels.get(report.parsed_intent or "", "Problème")
    
    title = f"Signalement citoyen: {intent_label} - {report.parsed_location_text or 'Localisation inconnue'}"
    
    # 4. Préparer les détails enrichis
    details = {
        "source": "citizen_report",
        "channel": report.channel,
        "language": report.language,
        "confidence_score": report.confidence_score,
        "original_message": report.raw_message,
        "parsed_intent": report.parsed_intent,
        "coordinates": {
            "lat": report.parsed_coordinates_lat,
            "lon": report.parsed_coordinates_lon
        } if report.parsed_coordinates_lat and report.parsed_coordinates_lon else None
    }
    
    # 5. Tags basés sur le type et le canal
    tags = []
    if report.parsed_intent:
        tags.append(report.parsed_intent)
    if report.channel:
        tags.append(f"via_{report.channel}")
    tags.append("citizen_report")
    
    # 6. Créer l'alerte officielle
    from src.database.orm_models import AlertORM
    import uuid
    
    new_alert = AlertORM(
        id=str(uuid.uuid4()),
        title=title,  # ✅ Titre enrichi
        message=report.raw_message,  # ✅ Message original
        alert_type=report.parsed_intent or "infrastructure",
        severity=severity,  # ✅ Sévérité basée sur confidence
        location=report.parsed_location_text or "Localisation inconnue",
        zone=report.parsed_location_text,  # ✅ Zone
        address=report.raw_message,  # ✅ Adresse = message
        region_id=report.region_id,
        town_id=report.town_id,
        district_id=report.district_id,
        status="active",
        is_resolved=False,
        detected_by="citizen_report",
        confidence=report.confidence_score,
        details=str(details),  # ✅ Détails JSON
        evidence=None,  # Pas de preuve pour SMS/USSD
        tags=",".join(tags),  # ✅ Tags
        mission_template=None
    )
    
    db.add(new_alert)
    await db.commit()
    await db.refresh(new_alert)
    
    # 7. Mettre à jour le signalement citoyen
    report.status = "converted"
    report.converted_alert_id = new_alert.id
    await db.commit()
    
    return {
        "status": "success",
        "message": "Signalement converti en alerte avec succès",
        "report_id": report.id,
        "alert_id": str(new_alert.id),
        "alert_title": title,
        "severity": severity
    }
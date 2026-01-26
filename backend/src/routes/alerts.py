# backend/src/routes/alerts.py - VERSION BASE DE DONNÉES UNIQUEMENT
from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

from src.models.schemas import Alert, AlertCreate, AlertType, AlertSeverity
from src.services.websocket_manager import manager
from src.database import get_database

router = APIRouter()

# ==================== CONVERSION ENTRE MODÈLES ====================

def alert_db_to_schema(alert_db: Any) -> Alert:
    """Convertir AlertDB (base de données) en Alert (schéma API)."""
    if hasattr(alert_db, 'model_dump'):
        alert_dict = alert_db.model_dump()
    elif hasattr(alert_db, 'dict'):
        alert_dict = alert_db.dict()
    else:
        alert_dict = alert_db
    
    # Gérer les champs qui peuvent avoir des noms différents en base de données
    alert_type = alert_dict.get('alert_type', alert_dict.get('type', 'waste'))
    location = alert_dict.get('location', {"lat": 12.65, "lon": -8.0})
    
    return Alert(
        id=alert_dict.get('id', f"alert_{uuid.uuid4().hex[:8]}"),
        type=alert_type,
        severity=alert_dict.get('severity', 'medium'),
        title=alert_dict.get('title', 'Alerte sans titre'),
        message=alert_dict.get('message', ''),
        location=location,
        status=alert_dict.get('status', 'active'),
        is_resolved=alert_dict.get('is_resolved', False),
        detected_at=alert_dict.get('detected_at', datetime.utcnow()),
        updated_at=alert_dict.get('updated_at', datetime.utcnow()),
        resolved_at=alert_dict.get('resolved_at'),
        robot_id=alert_dict.get('robot_id'),
        mission_id=alert_dict.get('mission_id'),
        acknowledged_by=alert_dict.get('acknowledged_by'),
        acknowledged_at=alert_dict.get('acknowledged_at'),
        resolved_by=alert_dict.get('resolved_by'),
        details=alert_dict.get('details', {}),
        confidence=alert_dict.get('confidence', 1.0),
        source=alert_dict.get('source', 'system'),
        evidence=alert_dict.get('evidence', []),
        tags=alert_dict.get('tags', [])
    )

def alert_create_to_db(alert_create: AlertCreate) -> Dict[str, Any]:
    """Convertir AlertCreate (schéma API) en données pour la base de données."""
    alert_dict = alert_create.model_dump() if hasattr(alert_create, 'model_dump') else alert_create.dict()
    
    return {
        "alert_type": alert_dict.get("type"),
        "severity": alert_dict.get("severity", "medium"),
        "title": alert_dict.get("title", "Nouvelle Alerte"),
        "message": alert_dict.get("message", ""),
        "location": alert_dict.get("location", {"lat": 12.65, "lon": -8.0}),
        "status": "active",
        "is_resolved": False,
        "robot_id": alert_dict.get("robot_id"),
        "mission_id": alert_dict.get("mission_id"),
        "details": alert_dict.get("details", {}),
        "confidence": alert_dict.get("confidence", 1.0),
        "tags": alert_dict.get("tags", [])
    }

# ==================== ROUTES ALERTES ====================

@router.get("/", response_model=List[Alert])
async def get_alerts(
    active_only: bool = False,
    type: Optional[str] = None,
    severity: Optional[str] = None
):
    """Récupérer toutes les alertes depuis la base de données"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        db_alerts = alerts_repo.read_all
        alerts = [alert_db_to_schema(alert) for alert in db_alerts]
        
        # Appliquer les filtres
        if active_only:
            alerts = [alert for alert in alerts if not alert.is_resolved]
        
        if type:
            alerts = [alert for alert in alerts if alert.type == type]
        
        if severity:
            alerts = [alert for alert in alerts if alert.severity == severity]
        
        return alerts
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.get("/{alert_id}", response_model=Alert)
async def get_alert(alert_id: str):
    """Récupérer une alerte spécifique depuis la base de données"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        alert_db = alerts_repo.get_by_id(alert_id)
        if not alert_db:
            raise HTTPException(status_code=404, detail="Alerte non trouvée")
        
        return alert_db_to_schema(alert_db)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.post("/", response_model=Alert)
async def create_alert(alert: AlertCreate):
    """Créer une nouvelle alerte dans la base de données"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Préparer les données pour la base de données
        alert_data = alert_create_to_db(alert)
        
        # Créer l'alerte
        alert_db = alerts_repo.create(alert_data)
        
        new_alert = alert_db_to_schema(alert_db)
        
        # Notifier les clients WebSocket (urgent pour dashboard)
        await manager.broadcast_to_type({
            "type": "alert_created",
            "alert": new_alert.model_dump() if hasattr(new_alert, 'model_dump') else new_alert.dict()
        }, "dashboard")
        
        return new_alert
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur création alerte: {str(e)}")

@router.post("/{alert_id}/resolve")
async def resolve_alert(alert_id: str):
    """Résoudre une alerte dans la base de données"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer l'alerte
        alert_db = alerts_repo.get_by_id(alert_id)
        if not alert_db:
            raise HTTPException(status_code=404, detail="Alerte non trouvée")
        
        # Mettre à jour l'alerte
        alert_db.is_resolved = True
        alert_db.status = "resolved"
        alert_db.resolved_at = datetime.utcnow()
        alert_db.updated_at = datetime.utcnow()
        
        alerts_repo.update(alert_id, alert_db)
        
        alert = alert_db_to_schema(alert_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "alert_resolved",
            "alert": alert.model_dump() if hasattr(alert, 'model_dump') else alert.dict()
        }, "dashboard")
        
        return {"message": "Alerte résolue", "alert": alert}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur résolution alerte: {str(e)}")
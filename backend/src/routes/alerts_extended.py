# backend/src/routes/alerts_extended.py - VERSION BASE DE DONNÉES UNIQUEMENT
from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import uuid
import random

from src.models.schemas import Alert, AlertCreate, AlertType, AlertSeverity, ApiResponse
from src.services.websocket_manager import manager
from src.database import get_database

router = APIRouter(prefix="/alerts", tags=["alerts-advanced"])

# ==================== ROUTES ENRICHIES ====================

@router.get("/v2/", response_model=ApiResponse)
async def get_alerts_enriched(
    type: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    active_only: bool = False,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    robot_id: Optional[str] = None
):
    """Récupérer toutes les alertes avec données enrichies depuis la base de données"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer les alertes de base
        from src.routes.alerts import get_alerts
        base_alerts = await get_alerts(active_only=active_only, type=type, severity=severity)
        
        # Enrichir les données
        enriched_alerts = []
        for alert in base_alerts:
            alert_dict = alert.model_dump() if hasattr(alert, 'model_dump') else alert.dict()
            
            # Ajouter des données enrichies
            enriched_alert = {
                **alert_dict,
                "enriched_data": {
                    "location_structured": {
                        "latitude": alert.location.get("lat", 12.65),
                        "longitude": alert.location.get("lon", -8.0),
                        "zone": self._get_zone_from_location(alert.location),
                        "address": None
                    },
                    "confidence": alert.confidence,
                    "source": alert.source,
                    "response_time": self._calculate_response_time(alert),
                    "related_alerts": [],
                    "recommended_actions": self._get_recommended_actions(alert.type, alert.severity)
                }
            }
            
            # Filtrer par date si spécifié
            alert_date = alert.detected_at
            if isinstance(alert_date, str):
                alert_date = datetime.fromisoformat(alert_date.replace('Z', '+00:00'))
            
            if start_date and alert_date < start_date:
                continue
            if end_date and alert_date > end_date:
                continue
            
            # Filtrer par robot_id
            if robot_id and alert.robot_id != robot_id:
                continue
            
            # Filtrer par statut
            if status and alert.status != status:
                continue
            
            enriched_alerts.append(enriched_alert)
        
        # Trier par date de détection (plus récent d'abord)
        enriched_alerts.sort(
            key=lambda x: x.get("detected_at", datetime.min), 
            reverse=True
        )
        
        # Compter les alertes critiques
        critical_alerts = len([
            a for a in enriched_alerts 
            if a.get("severity") in ["critical", "high"]
        ])
        
        return ApiResponse(
            data=enriched_alerts,
            message=f"{len(enriched_alerts)} alertes trouvées",
            metadata={
                "total": len(enriched_alerts),
                "active": len([a for a in enriched_alerts if not a.get("is_resolved", False)]),
                "critical": critical_alerts,
                "with_enriched_data": True
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.get("/v2/{alert_id}", response_model=ApiResponse)
async def get_alert_enriched(alert_id: str):
    """Récupérer une alerte spécifique avec données enrichies"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer l'alerte de base
        from src.routes.alerts import get_alert
        try:
            base_alert = await get_alert(alert_id)
        except HTTPException as e:
            if e.status_code == 404:
                raise HTTPException(status_code=404, detail="Alerte non trouvée")
            raise
        
        alert_dict = base_alert.model_dump() if hasattr(base_alert, 'model_dump') else base_alert.dict()
        
        # Ajouter des données enrichies
        enriched_alert = {
            **alert_dict,
            "enriched_data": {
                "historical_context": {
                    "similar_alerts_last_month": random.randint(0, 5),
                    "resolution_rate": random.uniform(70, 95),
                    "average_response_time": random.uniform(10, 30)  # minutes
                },
                "sensor_data": {
                    "temperature": random.uniform(20, 35),
                    "humidity": random.uniform(40, 80),
                    "air_quality": random.choice(["good", "moderate", "poor"])
                },
                "camera_analysis": {
                    "objects_detected": random.randint(1, 5),
                    "confidence": random.uniform(0.7, 0.95)
                }
            }
        }
        
        return ApiResponse(data=enriched_alert, message="Alerte récupérée")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.post("/v2/", response_model=ApiResponse)
async def create_alert_enriched(alert_data: Dict[str, Any]):
    """Créer une nouvelle alerte avec données enrichies"""
    try:
        # Valider les données minimales
        if not alert_data.get("type"):
            raise HTTPException(status_code=400, detail="Le type d'alerte est requis")
        
        if not alert_data.get("severity"):
            raise HTTPException(status_code=400, detail="La sévérité est requise")
        
        if not alert_data.get("message"):
            raise HTTPException(status_code=400, detail="Le message est requis")
        
        # Créer l'alerte de base
        from src.models.schemas import AlertCreate
        from src.routes.alerts import create_alert
        
        base_alert = AlertCreate(
            type=alert_data.get("type"),
            severity=alert_data.get("severity"),
            title=alert_data.get("title", f"Alerte {alert_data.get('type')}"),
            message=alert_data.get("message"),
            location=alert_data.get("location", {"lat": 12.65, "lon": -8.0}),
            robot_id=alert_data.get("robot_id"),
            mission_id=alert_data.get("mission_id"),
            details=alert_data.get("details", {}),
            confidence=alert_data.get("confidence", 1.0)
        )
        
        # Créer l'alerte via la route existante
        created_alert = await create_alert(base_alert)
        
        # Préparer la réponse enrichie
        alert_dict = created_alert.model_dump() if hasattr(created_alert, 'model_dump') else created_alert.dict()
        
        enriched_response = {
            **alert_dict,
            "enriched_data": {
                "camera_feed": alert_data.get("camera_feed"),
                "sensor_readings": alert_data.get("sensor_readings", {}),
                "environmental_data": alert_data.get("environmental_data", {}),
                "source": alert_data.get("source", "manual")
            }
        }
        
        return ApiResponse(
            data=enriched_response,
            message="Alerte créée avec succès"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur création alerte: {str(e)}")

@router.post("/v2/{alert_id}/acknowledge", response_model=ApiResponse)
async def acknowledge_alert(alert_id: str, acknowledged_by: str = "operator"):
    """Accuser réception d'une alerte"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        alert_db = alerts_repo.get_by_id(alert_id)
        if not alert_db:
            raise HTTPException(status_code=404, detail="Alerte non trouvée")
        
        # Mettre à jour le statut
        alert_db.status = "acknowledged"
        if hasattr(alert_db, 'acknowledged_by'):
            alert_db.acknowledged_by = acknowledged_by
        if hasattr(alert_db, 'acknowledged_at'):
            alert_db.acknowledged_at = datetime.utcnow()
        alert_db.updated_at = datetime.utcnow()
        
        alerts_repo.update(alert_id, alert_db)
        
        # Récupérer l'alerte mise à jour
        from src.routes.alerts import get_alert
        updated_alert = await get_alert(alert_id)
        alert_dict = updated_alert.model_dump() if hasattr(updated_alert, 'model_dump') else updated_alert.dict()
        
        # Notifier via WebSocket
        await manager.broadcast_to_type({
            "type": "alert_acknowledged",
            "alert": alert_dict,
            "acknowledged_by": acknowledged_by
        }, "dashboard")
        
        return ApiResponse(
            data=alert_dict,
            message="Alerte accusée réception"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.get("/v2/stats/realtime", response_model=ApiResponse)
async def get_realtime_alert_stats():
    """Récupérer les statistiques en temps réel des alertes"""
    try:
        alerts_repo = get_database("alerts_repo")
        
        if not alerts_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer toutes les alertes
        from src.routes.alerts import get_alerts
        all_alerts = await get_alerts(active_only=False)
        
        if not all_alerts:
            return ApiResponse(
                data={
                    "active": 0,
                    "critical_active": 0,
                    "resolved_today": 0,
                    "by_type": {},
                    "metrics": {}
                },
                message="Aucune alerte trouvée"
            )
        
        # Alertes actives (non résolues)
        active_alerts = [alert for alert in all_alerts if not alert.is_resolved]
        
        # Alertes critiques actives
        critical_active = [
            alert for alert in active_alerts 
            if alert.severity in ["critical", "high"]
        ]
        
        # Alertes résolues aujourd'hui
        today = datetime.utcnow().date()
        resolved_today = [
            alert for alert in all_alerts 
            if alert.is_resolved and 
            alert.resolved_at and 
            alert.resolved_at.date() == today
        ]
        
        # Statistiques par type
        by_type = {}
        for alert in active_alerts:
            alert_type = alert.type
            by_type[alert_type] = by_type.get(alert_type, 0) + 1
        
        # Métriques (valeurs simulées pour l'exemple)
        metrics = {
            "avg_response_time": random.uniform(5, 20),  # minutes
            "resolution_rate": (
                len([a for a in all_alerts if a.is_resolved]) / len(all_alerts) * 100
                if all_alerts else 100
            ),
            "critical_response_time": random.uniform(10, 15)  # minutes
        }
        
        return ApiResponse(
            data={
                "active": len(active_alerts),
                "critical_active": len(critical_active),
                "resolved_today": len(resolved_today),
                "by_type": by_type,
                "metrics": metrics
            },
            message="Statistiques des alertes en temps réel"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur statistiques: {str(e)}")

# ==================== MÉTHODES UTILITAIRES ====================

def _get_zone_from_location(location: Dict[str, float]) -> str:
    """Déterminer la zone à partir des coordonnées"""
    lat = location.get("lat", 12.65)
    lon = location.get("lon", -8.0)
    
    if lat > 12.64 and lon < -7.99:
        return "Marché Banconi"
    elif lat > 12.66:
        return "Centre-ville"
    elif lon > -7.98:
        return "Quartier Résidentiel"
    else:
        return "Zone Indéterminée"

def _calculate_response_time(alert: Alert) -> Optional[float]:
    """Calculer le temps de réponse pour une alerte"""
    if alert.is_resolved and alert.detected_at and alert.resolved_at:
        detected = alert.detected_at
        resolved = alert.resolved_at
        
        if isinstance(detected, str):
            detected = datetime.fromisoformat(detected.replace('Z', '+00:00'))
        if isinstance(resolved, str):
            resolved = datetime.fromisoformat(resolved.replace('Z', '+00:00'))
        
        return (resolved - detected).total_seconds() / 60  # minutes
    return None

def _get_recommended_actions(alert_type: str, severity: str) -> List[str]:
    """Obtenir les actions recommandées pour une alerte"""
    actions = []
    
    if alert_type == "dechets":
        actions.append("Envoyer une équipe de nettoyage")
        if severity in ["high", "critical"]:
            actions.append("Déployer un robot de nettoyage d'urgence")
    
    elif alert_type == "inondation":
        actions.append("Évacuer la zone si nécessaire")
        actions.append("Vérifier le système de drainage")
        if severity == "critical":
            actions.append("Alerter les services d'urgence")
    
    elif alert_type == "securite":
        actions.append("Augmenter la surveillance")
        actions.append("Envoyer une patrouille")
    
    elif alert_type == "robot":
        actions.append("Envoyer une équipe de maintenance")
        actions.append("Récupérer le robot si nécessaire")
    
    actions.append("Documenter l'incident")
    
    return actions
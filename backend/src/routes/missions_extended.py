# backend/src/routes/missions_extended.py - VERSION BASE DE DONNÉES UNIQUEMENT
from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import uuid
import random

from src.models.schemas import Mission, MissionCreate, MissionType, MissionPriority, ApiResponse
from src.services.websocket_manager import manager
from src.database import get_database

router = APIRouter(prefix="/missions", tags=["missions-advanced"])

# ==================== ROUTES ENRICHIES ====================

@router.get("/v2/", response_model=ApiResponse)
async def get_missions_enriched(
    type: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    robot_id: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
):
    """Récupérer toutes les missions avec données enrichies depuis la base de données"""
    try:
        missions_repo = get_database("missions_repo")
        robots_repo = get_database("robots_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer les missions de base
        from src.routes.missions import get_missions
        base_missions = await get_missions(
            status=status, 
            type=type, 
            robot_id=robot_id
        )
        
        # Enrichir les données
        enriched_missions = []
        for mission in base_missions:
            mission_dict = mission.model_dump() if hasattr(mission, 'model_dump') else mission.dict()
            
            # Récupérer le nom du robot si disponible
            robot_name = None
            if mission.robot_id and robots_repo:
                robot_db = robots_repo.get_by_id(mission.robot_id)
                if robot_db:
                    robot_name = getattr(robot_db, 'name', None)
            
            # Ajouter des données enrichies
            enriched_mission = {
                **mission_dict,
                "enriched_data": {
                    "robot_name": robot_name,
                    "efficiency_score": random.uniform(70, 95),  # Simulation
                    "distance_traveled": random.uniform(1, 5),  # km
                    "progress_percentage": (
                        100 if mission.status == "completed"
                        else random.randint(10, 90) if mission.status == "in_progress"
                        else 0
                    ),
                    "route_optimization": {
                        "optimized": True,
                        "estimated_fuel_saving": random.uniform(5, 15)  # %
                    }
                }
            }
            
            # Filtrer par date si spécifié
            mission_date = mission.scheduled_for
            if isinstance(mission_date, str):
                mission_date = datetime.fromisoformat(mission_date.replace('Z', '+00:00'))
            
            if start_date and mission_date < start_date:
                continue
            if end_date and mission_date > end_date:
                continue
            
            enriched_missions.append(enriched_mission)
        
        # Trier par date planifiée
        enriched_missions.sort(key=lambda x: x.get("scheduled_for", datetime.min))
        
        return ApiResponse(
            data=enriched_missions,
            message=f"{len(enriched_missions)} missions trouvées",
            metadata={
                "total": len(enriched_missions),
                "with_enriched_data": True
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.get("/v2/{mission_id}", response_model=ApiResponse)
async def get_mission_enriched(mission_id: str):
    """Récupérer une mission spécifique avec données enrichies"""
    try:
        missions_repo = get_database("missions_repo")
        robots_repo = get_database("robots_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer la mission de base
        from src.routes.missions import get_mission
        try:
            base_mission = await get_mission(mission_id)
        except HTTPException as e:
            if e.status_code == 404:
                raise HTTPException(status_code=404, detail="Mission non trouvée")
            raise
        
        mission_dict = base_mission.model_dump() if hasattr(base_mission, 'model_dump') else base_mission.dict()
        
        # Récupérer le nom du robot
        robot_name = None
        if base_mission.robot_id and robots_repo:
            robot_db = robots_repo.get_by_id(base_mission.robot_id)
            if robot_db:
                robot_name = getattr(robot_db, 'name', None)
        
        # Ajouter des données enrichies
        enriched_mission = {
            **mission_dict,
            "enriched_data": {
                "robot_name": robot_name,
                "detailed_metrics": {
                    "efficiency": random.uniform(70, 95),
                    "accuracy": random.uniform(85, 99),
                    "completion_rate": 100 if base_mission.status == "completed" else random.randint(0, 100)
                },
                "environmental_impact": {
                    "co2_saved": random.uniform(10, 50),  # kg
                    "waste_collected": random.uniform(5, 20) if base_mission.type == "cleaning" else 0,  # kg
                    "water_used": random.uniform(50, 200) if base_mission.type == "watering" else 0  # litres
                }
            }
        }
        
        return ApiResponse(data=enriched_mission, message="Mission récupérée")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.post("/v2/", response_model=ApiResponse)
async def create_mission_enriched(mission_data: Dict[str, Any]):
    """Créer une nouvelle mission avec données enrichies"""
    try:
        # Valider les données minimales
        if not mission_data.get("name"):
            raise HTTPException(status_code=400, detail="Le nom de la mission est requis")
        
        mission_type = mission_data.get("type")
        if mission_type not in ["cleaning", "surveillance", "watering"]:
            raise HTTPException(status_code=400, detail="Type de mission invalide")
        
        # Créer la mission de base
        from src.models.schemas import MissionCreate
        from src.routes.missions import create_mission
        
        base_mission = MissionCreate(
            name=mission_data["name"],
            type=mission_type,
            priority=mission_data.get("priority", "medium"),
            scheduled_for=mission_data.get("scheduled_for", datetime.utcnow() + timedelta(hours=1)),
            estimated_duration=mission_data.get("estimated_duration", 60),
            robot_id=mission_data.get("robot_id"),
            description=mission_data.get("description"),
            route_coordinates=mission_data.get("route_coordinates"),
            area=mission_data.get("area"),
            mission_data=mission_data.get("mission_data"),
            tags=mission_data.get("tags", [])
        )
        
        # Créer la mission via la route existante
        created_mission = await create_mission(base_mission)
        
        # Préparer la réponse enrichie
        mission_dict = created_mission.model_dump() if hasattr(created_mission, 'model_dump') else created_mission.dict()
        
        enriched_response = {
            **mission_dict,
            "enriched_data": {
                "optimization_parameters": mission_data.get("optimization_parameters", {}),
                "constraints": mission_data.get("constraints", []),
                "emergency_protocols": mission_data.get("emergency_protocols", []),
                "created_by": mission_data.get("created_by", "dashboard")
            }
        }
        
        return ApiResponse(
            data=enriched_response,
            message=f"Mission '{mission_data['name']}' créée avec succès"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur création mission: {str(e)}")

@router.get("/v2/stats/summary", response_model=ApiResponse)
async def get_missions_summary():
    """Récupérer les statistiques des missions"""
    try:
        missions_repo = get_database("missions_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer toutes les missions
        from src.routes.missions import get_missions
        all_missions = await get_missions()
        
        if not all_missions:
            return ApiResponse(
                data={
                    "total": 0,
                    "today": 0,
                    "in_progress": 0,
                    "completed_today": 0,
                    "by_type": {},
                    "by_status": {},
                    "metrics": {}
                },
                message="Aucune mission trouvée"
            )
        
        total_missions = len(all_missions)
        today = datetime.utcnow().date()
        
        missions_today = len([
            m for m in all_missions 
            if m.created_at.date() == today
        ])
        
        missions_in_progress = len([
            m for m in all_missions 
            if m.status == "in_progress"
        ])
        
        completed_today = len([
            m for m in all_missions 
            if m.status == "completed" and 
            m.completed_at and 
            m.completed_at.date() == today
        ])
        
        # Statistiques par type
        by_type = {}
        for mission in all_missions:
            mission_type = mission.type
            by_type[mission_type] = by_type.get(mission_type, 0) + 1
        
        # Statistiques par statut
        by_status = {}
        for mission in all_missions:
            status = mission.status
            by_status[status] = by_status.get(status, 0) + 1
        
        # Métriques (valeurs simulées pour l'exemple)
        metrics = {
            "total_waste_collected": sum(
                1 for m in all_missions if m.type == "cleaning"
            ) * random.uniform(5, 20),  # kg
            "total_distance": sum(
                1 for m in all_missions if m.status == "completed"
            ) * random.uniform(1, 5),  # km
            "average_duration": sum(
                m.estimated_duration for m in all_missions
            ) / total_missions if total_missions > 0 else 0
        }
        
        return ApiResponse(
            data={
                "total": total_missions,
                "today": missions_today,
                "in_progress": missions_in_progress,
                "completed_today": completed_today,
                "by_type": by_type,
                "by_status": by_status,
                "metrics": metrics
            },
            message="Statistiques des missions"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur statistiques: {str(e)}")
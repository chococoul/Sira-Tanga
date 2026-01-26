# backend/src/routes/missions.py - VERSION BASE DE DONNÉES UNIQUEMENT
from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

from src.models.schemas import Mission, MissionCreate, MissionType, MissionPriority
from src.services.websocket_manager import manager
from src.database import get_database

router = APIRouter()

# ==================== CONVERSION ENTRE MODÈLES ====================

def mission_db_to_schema(mission_db: Any) -> Mission:
    """Convertir MissionDB (base de données) en Mission (schéma API)."""
    if hasattr(mission_db, 'model_dump'):
        mission_dict = mission_db.model_dump()
    elif hasattr(mission_db, 'dict'):
        mission_dict = mission_db.dict()
    else:
        mission_dict = mission_db
    
    # Gérer les champs qui peuvent avoir des noms différents en base de données
    mission_type = mission_dict.get('mission_type', mission_dict.get('type', 'cleaning'))
    robot_name = mission_dict.get('robot_name')
    
    return Mission(
        id=mission_dict.get('id', f"mission_{uuid.uuid4().hex[:8]}"),
        name=mission_dict.get('name', 'Mission sans nom'),
        type=mission_type,
        priority=mission_dict.get('priority', 'medium'),
        status=mission_dict.get('status', 'pending'),
        robot_id=mission_dict.get('robot_id'),
        robot_name=robot_name,
        scheduled_for=mission_dict.get('scheduled_for', datetime.utcnow()),
        estimated_duration=mission_dict.get('estimated_duration', 60),
        created_at=mission_dict.get('created_at', datetime.utcnow()),
        updated_at=mission_dict.get('updated_at', datetime.utcnow()),
        description=mission_dict.get('description'),
        started_at=mission_dict.get('started_at'),
        completed_at=mission_dict.get('completed_at'),
        actual_duration=mission_dict.get('actual_duration'),
        route_coordinates=mission_dict.get('route_coordinates'),
        area=mission_dict.get('area'),
        mission_data=mission_dict.get('mission_data'),
        created_by=mission_dict.get('created_by', 'system'),
        notes=mission_dict.get('notes'),
        tags=mission_dict.get('tags', [])
    )

def mission_create_to_db(mission_create: MissionCreate) -> Dict[str, Any]:
    """Convertir MissionCreate (schéma API) en données pour la base de données."""
    mission_dict = mission_create.model_dump() if hasattr(mission_create, 'model_dump') else mission_create.dict()
    
    return {
        "name": mission_dict.get("name"),
        "mission_type": mission_dict.get("type"),
        "priority": mission_dict.get("priority", "medium"),
        "status": "pending",
        "robot_id": mission_dict.get("robot_id"),
        "scheduled_for": mission_dict.get("scheduled_for"),
        "estimated_duration": mission_dict.get("estimated_duration"),
        "description": mission_dict.get("description"),
        "route_coordinates": mission_dict.get("route_coordinates"),
        "area_polygon": mission_dict.get("area"),
        "mission_data": mission_dict.get("mission_data"),
        "tags": mission_dict.get("tags", [])
    }

# ==================== ROUTES MISSIONS ====================

@router.get("/", response_model=List[Mission])
async def get_missions(
    status: Optional[str] = None,
    type: Optional[str] = None,
    robot_id: Optional[str] = None
):
    """Récupérer toutes les missions depuis la base de données"""
    try:
        missions_repo = get_database("missions_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        db_missions = missions_repo.read_all
        missions = [mission_db_to_schema(mission) for mission in db_missions]
        
        # Appliquer les filtres
        if status:
            missions = [m for m in missions if m.status == status]
        
        if type:
            missions = [m for m in missions if m.type == type]
        
        if robot_id:
            missions = [m for m in missions if m.robot_id == robot_id]
        
        return missions
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.get("/{mission_id}", response_model=Mission)
async def get_mission(mission_id: str):
    """Récupérer une mission spécifique depuis la base de données"""
    try:
        missions_repo = get_database("missions_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        mission_db = missions_repo.get_by_id(mission_id)
        if not mission_db:
            raise HTTPException(status_code=404, detail="Mission non trouvée")
        
        return mission_db_to_schema(mission_db)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.post("/", response_model=Mission)
async def create_mission(mission: MissionCreate):
    """Créer une nouvelle mission dans la base de données"""
    try:
        missions_repo = get_database("missions_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Préparer les données pour la base de données
        mission_data = mission_create_to_db(mission)
        
        # Créer la mission
        mission_db = missions_repo.create(mission_data)
        
        new_mission = mission_db_to_schema(mission_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "mission_created",
            "mission": new_mission.model_dump() if hasattr(new_mission, 'model_dump') else new_mission.dict()
        }, "dashboard")
        
        return new_mission
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur création mission: {str(e)}")

@router.put("/{mission_id}", response_model=Mission)
async def update_mission(mission_id: str, mission_update: MissionCreate):
    """Mettre à jour une mission dans la base de données"""
    try:
        missions_repo = get_database("missions_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer la mission existante
        existing_mission_db = missions_repo.get_by_id(mission_id)
        if not existing_mission_db:
            raise HTTPException(status_code=404, detail="Mission non trouvée")
        
        # Mettre à jour les champs
        update_data = mission_update.model_dump(exclude_unset=True) if hasattr(mission_update, 'model_dump') else mission_update.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if value is not None and hasattr(existing_mission_db, field):
                setattr(existing_mission_db, field, value)
        
        existing_mission_db.updated_at = datetime.utcnow()
        
        # Sauvegarder
        updated_mission_db = missions_repo.update(mission_id, existing_mission_db)
        updated_mission = mission_db_to_schema(updated_mission_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "mission_updated",
            "mission": updated_mission.model_dump() if hasattr(updated_mission, 'model_dump') else updated_mission.dict()
        }, "dashboard")
        
        return updated_mission
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur mise à jour mission: {str(e)}")

@router.delete("/{mission_id}")
async def delete_mission(mission_id: str):
    """Supprimer une mission de la base de données"""
    try:
        missions_repo = get_database("missions_repo")
        
        if not missions_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        if not missions_repo.get_by_id(mission_id):
            raise HTTPException(status_code=404, detail="Mission non trouvée")
        
        missions_repo.delete(mission_id)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "mission_deleted",
            "mission_id": mission_id
        }, "dashboard")
        
        return {"message": "Mission supprimée avec succès"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur suppression mission: {str(e)}")

@router.post("/{mission_id}/start")
async def start_mission(mission_id: str):
    """Démarrer une mission"""
    try:
        missions_repo = get_database("missions_repo")
        robots_repo = get_database("robots_repo")
        
        if not missions_repo or not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer la mission
        mission_db = missions_repo.get_by_id(mission_id)
        if not mission_db:
            raise HTTPException(status_code=404, detail="Mission non trouvée")
        
        # Mettre à jour la mission
        mission_db.status = "in_progress"
        mission_db.started_at = datetime.utcnow()
        mission_db.updated_at = datetime.utcnow()
        
        missions_repo.update(mission_id, mission_db)
        
        # Si un robot est assigné, changer son statut
        if mission_db.robot_id:
            robot_db = robots_repo.get_by_id(mission_db.robot_id)
            if robot_db:
                robot_db.status = "on_mission"
                robot_db.updated_at = datetime.utcnow()
                robots_repo.update(mission_db.robot_id, robot_db)
        
        mission = mission_db_to_schema(mission_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "mission_started",
            "mission": mission.model_dump() if hasattr(mission, 'model_dump') else mission.dict()
        }, "dashboard")
        
        return {"message": "Mission démarrée", "mission": mission}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur démarrage mission: {str(e)}")

@router.post("/{mission_id}/complete")
async def complete_mission(mission_id: str):
    """Compléter une mission"""
    try:
        missions_repo = get_database("missions_repo")
        robots_repo = get_database("robots_repo")
        
        if not missions_repo or not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer la mission
        mission_db = missions_repo.get_by_id(mission_id)
        if not mission_db:
            raise HTTPException(status_code=404, detail="Mission non trouvée")
        
        # Calculer la durée réelle
        actual_duration = None
        if mission_db.started_at:
            actual_duration = int((datetime.utcnow() - mission_db.started_at).total_seconds() / 60)
        
        # Mettre à jour la mission
        mission_db.status = "completed"
        mission_db.completed_at = datetime.utcnow()
        mission_db.actual_duration = actual_duration
        mission_db.updated_at = datetime.utcnow()
        
        missions_repo.update(mission_id, mission_db)
        
        # Si un robot est assigné, le remettre en idle
        if mission_db.robot_id:
            robot_db = robots_repo.get_by_id(mission_db.robot_id)
            if robot_db:
                robot_db.status = "idle"
                robot_db.updated_at = datetime.utcnow()
                robots_repo.update(mission_db.robot_id, robot_db)
        
        mission = mission_db_to_schema(mission_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "mission_completed",
            "mission": mission.model_dump() if hasattr(mission, 'model_dump') else mission.dict()
        }, "dashboard")
        
        return {"message": "Mission complétée", "mission": mission}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur complétion mission: {str(e)}")
# backend/src/routes/robots.py - VERSION BASE DE DONNÉES UNIQUEMENT
from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

# Importez les modèles de la base de données
from src.database.models import RobotDB, RobotCreateDB, RobotUpdateDB
from src.database import get_database

# Importez aussi les modèles de schéma pour la compatibilité
from src.models.schemas import Robot, RobotCreate, RobotUpdate, RobotCommand
from src.services.websocket_manager import manager

router = APIRouter()

# ==================== CONVERSION ENTRE MODÈLES ====================

def robot_db_to_schema(robot_db: RobotDB) -> Robot:
    """Convertir RobotDB (base de données) en Robot (schéma API)."""
    # Utiliser model_dump() pour Pydantic v2, sinon dict()
    robot_dict = robot_db.model_dump() if hasattr(robot_db, 'model_dump') else robot_db.dict()
    
    return Robot(
        id=robot_dict.get('id', str(uuid.uuid4())),
        name=robot_dict.get('name', 'Robot Sans Nom'),
        model=robot_dict.get('model', 'Sira-Tanga V1'),
        battery_level=robot_dict.get('battery_level', 100.0),
        status=robot_dict.get('status', 'idle'),
        latitude=robot_dict.get('latitude', 12.65),
        longitude=robot_dict.get('longitude', -8.0),
        created_at=robot_dict.get('created_at', datetime.utcnow()),
        last_maintenance=robot_dict.get('last_maintenance'),
        # Les validateurs dans Robot vont générer position, lat, lon, battery automatiquement
        systems=robot_dict.get('systems', {
            "cleaning": "operational",
            "navigation": "operational",
            "communication": "operational",
            "sensors": "operational"
        }),
        metrics={
            "total_distance": robot_dict.get('total_distance', 0.0),
            "total_missions": robot_dict.get('total_missions', 0),
            "uptime": robot_dict.get('uptime_hours', 0.0),
            "last_mission_at": robot_dict.get('last_mission_at')
        },
        capabilities=robot_dict.get('capabilities', ["cleaning", "surveillance", "watering"]),
        last_communication=robot_dict.get('updated_at', datetime.utcnow()),
        tags=robot_dict.get('tags', []),
        metadata=robot_dict.get('metadata', {})
    )

def robot_create_to_db(robot_create: RobotCreate) -> RobotCreateDB:
    """Convertir RobotCreate (schéma API) en RobotCreateDB (base de données)."""
    # Utiliser model_dump() pour Pydantic v2
    robot_dict = robot_create.model_dump() if hasattr(robot_create, 'model_dump') else robot_create.dict()
    
    return RobotCreateDB(
        name=robot_dict.get('name'),
        model=robot_dict.get('model', "Sira-Tanga V1"),
        battery_level=robot_dict.get('battery_level', 100.0),
        status=robot_dict.get('status', "idle"),
        latitude=robot_dict.get('latitude', 12.65),
        longitude=robot_dict.get('longitude', -8.0),
        systems=robot_dict.get('systems', {
            "cleaning": "operational",
            "navigation": "operational",
            "communication": "operational",
            "sensors": "operational"
        }),
        tags=robot_dict.get('tags', [])
    )

# ==================== ROUTES ROBOTS ====================

@router.get("/", response_model=List[Robot])
async def get_robots(
    status: Optional[str] = None,
    min_battery: Optional[int] = None,
    capability: Optional[str] = None
):
    """Récupérer tous les robots depuis la base de données"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        db_robots = robots_repo.read_all()
        robots = [robot_db_to_schema(robot) for robot in db_robots]
        
        # Appliquer les filtres
        if status:
            robots = [r for r in robots if r.status == status]
        
        if min_battery is not None:
            robots = [r for r in robots if r.battery_level >= min_battery]
        
        if capability:
            robots = [r for r in robots if capability in (r.capabilities or [])]
        
        return robots
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.get("/{robot_id}", response_model=Robot)
async def get_robot(robot_id: str):
    """Récupérer un robot spécifique depuis la base de données"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        robot_db = robots_repo.get_by_id(robot_id)
        if not robot_db:
            raise HTTPException(status_code=404, detail="Robot non trouvé")
        
        return robot_db_to_schema(robot_db)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur base de données: {str(e)}")

@router.post("/", response_model=Robot)
async def create_robot(robot_data: RobotCreate):
    """Créer un nouveau robot dans la base de données"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        robot_create_db = robot_create_to_db(robot_data)
        robot_db = robots_repo.create(robot_create_db)
        
        created_robot = robot_db_to_schema(robot_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "robot_created",
            "robot": created_robot.model_dump() if hasattr(created_robot, 'model_dump') else created_robot.dict()
        }, "dashboard")
        
        return created_robot
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur création robot: {str(e)}")

@router.put("/{robot_id}", response_model=Robot)
async def update_robot(robot_id: str, robot_update: RobotUpdate):
    """Mettre à jour un robot dans la base de données"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # Récupérer le robot existant
        existing_robot_db = robots_repo.get_by_id(robot_id)
        if not existing_robot_db:
            raise HTTPException(status_code=404, detail="Robot non trouvé")
        
        # Mettre à jour les champs
        update_data = robot_update.model_dump(exclude_unset=True) if hasattr(robot_update, 'model_dump') else robot_update.dict(exclude_unset=True)
        
        # Appliquer les mises à jour
        for field, value in update_data.items():
            if value is not None and hasattr(existing_robot_db, field):
                setattr(existing_robot_db, field, value)
        
        # Mettre à jour le timestamp
        existing_robot_db.updated_at = datetime.utcnow()
        
        # Sauvegarder
        updated_robot_db = robots_repo.update(robot_id, existing_robot_db)
        
        updated_robot = robot_db_to_schema(updated_robot_db)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "robot_updated",
            "robot": updated_robot.model_dump() if hasattr(updated_robot, 'model_dump') else updated_robot.dict()
        }, "dashboard")
        
        return updated_robot
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur mise à jour robot: {str(e)}")

@router.delete("/{robot_id}")
async def delete_robot(robot_id: str):
    """Supprimer un robot de la base de données"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        if not robots_repo.get_by_id(robot_id):
            raise HTTPException(status_code=404, detail="Robot non trouvé")
        
        robots_repo.delete(robot_id)
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "robot_deleted",
            "robot_id": robot_id
        }, "dashboard")
        
        return {"message": "Robot supprimé avec succès"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur suppression robot: {str(e)}")

# ==================== COMMANDES ROBOTS ====================

# @router.post("/{robot_id}/commands", response_model=Dict[str, Any])
# async def send_robot_command(robot_id: str, command: RobotCommand):
#     """Envoyer une commande au robot"""
#     try:
#         robots_repo = get_database("robots_repo")
        
#         if not robots_repo:
#             raise HTTPException(status_code=503, detail="Base de données non disponible")
        
#         robot_db = robots_repo.get_by_id(robot_id)
#         if not robot_db:
#             raise HTTPException(status_code=404, detail="Robot non trouvé")
        
#         # Traiter la commande
#         command_id = f"cmd_{uuid.uuid4().hex[:8]}"
        
#         if command.action == "start_mission":
#             robot_db.status = "on_mission"
#             response_msg = "Mission démarrée"
            
#         elif command.action == "stop_mission":
#             robot_db.status = "idle"
#             response_msg = "Mission arrêtée"
            
#         elif command.action == "charge":
#             robot_db.status = "charging"
#             robot_db.battery_level = min(100, robot_db.battery_level + 20)
#             response_msg = "Charge démarrée"
            
#         else:
#             raise HTTPException(status_code=400, detail=f"Commande inconnue: {command.action}")
        
#         robot_db.updated_at = datetime.utcnow()
#         robots_repo.update(robot_id, robot_db)
        
#         robot = robot_db_to_schema(robot_db)
        
#         response = {
#             "command_id": command_id,
#             "robot_id": robot_id,
#             "action": command.action,
#             "success": True,
#             "message": response_msg,
#             "robot": robot.model_dump() if hasattr(robot, 'model_dump') else robot.dict(),
#             "timestamp": datetime.utcnow().isoformat()
#         }
        
#         # Notifier les clients WebSocket
#         await manager.broadcast_to_type({
#             "type": "robot_command_response",
#             "data": response
#         }, "dashboard")
        
#         return response
        
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"Erreur commande robot: {str(e)}")

# backend/src/routes/robots.py - CORRECTION COMPLÈTE DE LA ROUTE COMMANDES

@router.post("/{robot_id}/commands", response_model=Dict[str, Any])
async def send_robot_command(robot_id: str, command: RobotCommand):
    """Envoyer une commande au robot"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        # ESSAYER DIFFÉRENTES MÉTHODES POUR RÉCUPÉRER LE ROBOT
        robot_db = None
        
        # Option 1: Utiliser get_by_id() si disponible
        if hasattr(robots_repo, 'get_by_id') and callable(robots_repo.get_by_id):
            robot_db = robots_repo.get_by_id(robot_id)
        # Option 2: Utiliser read() si disponible  
        elif hasattr(robots_repo, 'read') and callable(robots_repo.read):
            robot_db = robots_repo.read(robot_id)
        # Option 3: Accéder directement à la base de données
        elif hasattr(robots_repo, 'db') and hasattr(robots_repo.db, 'get_by_id'):
            robot_db = robots_repo.db.get_by_id(robot_id)
        else:
            raise HTTPException(status_code=500, detail="Aucune méthode de récupération disponible")
        
        if not robot_db:
            raise HTTPException(status_code=404, detail="Robot non trouvé")
        
        # Traiter la commande
        command_id = f"cmd_{uuid.uuid4().hex[:8]}"
        
        if command.action == "start_mission":
            # Mettre à jour le statut du robot
            update_data = {"status": "on_mission"}
            response_msg = "Mission démarrée"
            
        elif command.action == "stop_mission":
            update_data = {"status": "idle"}
            response_msg = "Mission arrêtée"
            
        elif command.action == "charge":
            update_data = {
                "status": "charging",
                "battery_level": min(100, getattr(robot_db, 'battery_level', 0) + 20)
            }
            response_msg = "Charge démarrée"
            
        else:
            raise HTTPException(status_code=400, detail=f"Commande inconnue: {command.action}")
        
        # Mettre à jour le robot
        updated_robot = None
        
        # Essayer différentes méthodes de mise à jour
        if hasattr(robots_repo, 'update') and callable(robots_repo.update):
            updated_robot = robots_repo.update(robot_id, update_data)
        elif hasattr(robots_repo, 'update_item') and callable(robots_repo.update_item):
            updated_robot = robots_repo.update_item(robot_id, update_data)
        elif hasattr(robots_repo, 'db') and hasattr(robots_repo.db, 'update'):
            updated_robot = robots_repo.db.update(robot_id, update_data)
        
        if not updated_robot:
            raise HTTPException(status_code=500, detail="Erreur lors de la mise à jour du robot")
        
        # Convertir pour la réponse
        robot = robot_db_to_schema(updated_robot)
        
        # Préparer la réponse
        response = {
            "command_id": command_id,
            "robot_id": robot_id,
            "action": command.action,
            "success": True,
            "message": response_msg,
            "robot": robot.model_dump() if hasattr(robot, 'model_dump') else robot.dict(),
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Notifier les clients WebSocket
        await manager.broadcast_to_type({
            "type": "robot_command_response",
            "data": response
        }, "dashboard")
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Erreur commande robot: {str(e)}")
# ==================== MÉTRIQUES ET STATS ====================

@router.get("/metrics/summary")
async def get_robots_metrics():
    """Récupérer les métriques agrégées des robots"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            return {
                "totalRobots": 0,
                "availableRobots": 0,
                "averageBattery": 0,
                "robotsOnMission": 0,
                "robotsInMaintenance": 0,
                "timestamp": datetime.utcnow().isoformat()
            }
        
        db_robots = robots_repo.read_all()
        robots = [robot_db_to_schema(robot) for robot in db_robots]
        
        if not robots:
            return {
                "totalRobots": 0,
                "availableRobots": 0,
                "averageBattery": 0,
                "robotsOnMission": 0,
                "robotsInMaintenance": 0,
                "timestamp": datetime.utcnow().isoformat()
            }
        
        total = len(robots)
        available = len([r for r in robots if r.status in ["idle", "charging"]])
        on_mission = len([r for r in robots if r.status == "on_mission"])
        in_maintenance = len([r for r in robots if r.status == "maintenance"])
        avg_battery = sum(r.battery_level for r in robots) / total
        
        return {
            "totalRobots": total,
            "availableRobots": available,
            "averageBattery": round(avg_battery, 1),
            "robotsOnMission": on_mission,
            "robotsInMaintenance": in_maintenance,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        print(f"⚠️ Erreur métriques: {e}")
        return {
            "totalRobots": 0,
            "availableRobots": 0,
            "averageBattery": 0,
            "robotsOnMission": 0,
            "robotsInMaintenance": 0,
            "timestamp": datetime.utcnow().isoformat()
        }

# ==================== DIAGNOSTIC ET MAINTENANCE ====================

@router.post("/{robot_id}/maintenance/start")
async def start_maintenance(robot_id: str):
    """Démarrer la maintenance d'un robot"""
    try:
        robots_repo = get_database("robots_repo")
        
        if not robots_repo:
            raise HTTPException(status_code=503, detail="Base de données non disponible")
        
        robot_db = robots_repo.get_by_id(robot_id)
        if not robot_db:
            raise HTTPException(status_code=404, detail="Robot non trouvé")
        
        robot_db.status = "maintenance"
        robot_db.last_maintenance = datetime.utcnow()
        robot_db.updated_at = datetime.utcnow()
        robots_repo.update(robot_id, robot_db)
        
        robot = robot_db_to_schema(robot_db)
        
        # Notifier via WebSocket
        await manager.broadcast_to_type({
            "type": "robot_updated",
            "robot": robot.model_dump() if hasattr(robot, 'model_dump') else robot.dict()
        }, "dashboard")
        
        return {
            "message": "Maintenance démarrée",
            "robot": robot.model_dump() if hasattr(robot, 'model_dump') else robot.dict()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur maintenance: {str(e)}")
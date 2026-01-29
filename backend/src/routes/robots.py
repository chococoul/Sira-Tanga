
from fastapi import APIRouter, HTTPException, Response, status
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

# DB models & defaults
from src.database.models import (
    RobotDB, RobotCreateDB, RobotUpdateDB,
    DEFAULT_SYSTEMS, DEFAULT_CAPABILITIES
)
from src.database import get_database

# API schemas (REST layer)
from src.models.schemas import Robot, RobotCreate, RobotUpdate, RobotCommand
from src.services.websocket_manager import manager

router = APIRouter()  # prefix fourni dans main.py


# ==================== Helpers ====================

def _robots_repo():
    repo = get_database("robots_repo")
    if not repo:
        raise HTTPException(status_code=503, detail="Base de données non disponible")
    return repo

def _robot_db_to_schema(robot_db: RobotDB) -> Robot:
    rd = robot_db.model_dump() if hasattr(robot_db, "model_dump") else robot_db.dict()
    return Robot(
        id=rd.get("id", str(uuid.uuid4())),
        name=rd.get("name", "Robot Sans Nom"),
        model=rd.get("model", "Sira-Tanga V1"),
        battery_level=rd.get("battery_level", 100.0),
        status=rd.get("status", "idle"),
        latitude=rd.get("latitude", 12.65),
        longitude=rd.get("longitude", -8.0),
        created_at=rd.get("created_at", datetime.utcnow()),
        last_maintenance=rd.get("last_maintenance"),
        systems=rd.get("systems") or DEFAULT_SYSTEMS.copy(),
        metrics={
            "total_distance": rd.get("total_distance", 0.0),
            "total_missions": rd.get("total_missions", 0),
            "uptime": rd.get("uptime_hours", 0.0),
            "last_mission_at": rd.get("last_mission_at")
        },
        capabilities=rd.get("capabilities") or DEFAULT_CAPABILITIES.copy(),
        last_communication=rd.get("updated_at", datetime.utcnow()),
        tags=rd.get("tags") or [],
        metadata=rd.get("metadata") or {}
    )

def _robot_create_to_db(robot_create: RobotCreate) -> RobotCreateDB:
    rc = robot_create.model_dump() if hasattr(robot_create, "model_dump") else robot_create.dict()
    return RobotCreateDB(
        name=rc["name"],
        model=rc.get("model") or "Sira-Tanga V1",
        battery_level=rc.get("battery_level", 100.0),
        status=rc.get("status", "idle"),
        latitude=rc.get("latitude", 12.65),
        longitude=rc.get("longitude", -8.0),
        systems=rc.get("systems") or DEFAULT_SYSTEMS.copy(),
        tags=rc.get("tags") or [],
        capabilities=rc.get("capabilities") or DEFAULT_CAPABILITIES.copy(),
    )

def _get_by_id_or_404(robot_id: str) -> RobotDB:
    """
    Essaie d'abord via repository.read(id). Si indisponible,
    tente l'accès direct à la DB (repo.db.get_by_id).
    """
    repo = _robots_repo()
    db_obj = None

    if hasattr(repo, "read") and callable(repo.read):
        db_obj = repo.read(robot_id)
    if not db_obj and hasattr(repo, "db") and hasattr(repo.db, "get_by_id"):
        db_obj = repo.db.get_by_id(robot_id)

    if not db_obj:
        raise HTTPException(status_code=404, detail="Robot non trouvé")
    return db_obj


# ==================== Métriques (statique) ====================

@router.get("/metrics/summary")
async def get_robots_metrics():
    """
    Agrégats basiques :
    - total
    - disponibles (idle/charging)
    - en mission
    - en maintenance
    - batterie moyenne
    """
    repo = _robots_repo()
    db_items = repo.read_all() if hasattr(repo, "read_all") else []
    robots = [_robot_db_to_schema(r) for r in db_items] if db_items else []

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


# ==================== CRUD ====================

@router.get("/", response_model=List[Robot])
async def list_robots(
    status: Optional[str] = None,
    min_battery: Optional[int] = None,
    capability: Optional[str] = None
):
    repo = _robots_repo()
    db_items = repo.read_all() if hasattr(repo, "read_all") else []
    robots = [_robot_db_to_schema(r) for r in db_items]

    if status:
        robots = [r for r in robots if r.status == status]
    if min_battery is not None:
        robots = [r for r in robots if r.battery_level >= min_battery]
    if capability:
        robots = [r for r in robots if capability in (r.capabilities or [])]

    return robots


@router.get("/{robot_id}", response_model=Robot)
async def get_robot(robot_id: str):
    db_robot = _get_by_id_or_404(robot_id)
    return _robot_db_to_schema(db_robot)


@router.post("/", response_model=Robot, status_code=201)
async def create_robot(payload: RobotCreate):
    repo = _robots_repo()
    to_db = _robot_create_to_db(payload)
    db_robot = repo.create(to_db)  # JSONRepository.create -> JSONDatabase.create
    robot = _robot_db_to_schema(db_robot)

    await manager.broadcast_to_type({
        "type": "robot_created",
        "robot": robot.model_dump() if hasattr(robot, "model_dump") else robot.dict()
    }, "dashboard")

    return robot


@router.patch("/{robot_id}", response_model=Robot)
async def patch_robot(robot_id: str, changes: RobotUpdate):
    repo = _robots_repo()
    _ = _get_by_id_or_404(robot_id)  # 404 si absent

    update_data = changes.model_dump(exclude_unset=True, exclude_none=True) \
        if hasattr(changes, "model_dump") else changes.dict(exclude_unset=True, exclude_none=True)

    # Gardes-fous : ne jamais écrire None/vides pour ces champs
    if "systems" in update_data and not update_data["systems"]:
        update_data["systems"] = DEFAULT_SYSTEMS.copy()
    if "tags" in update_data and update_data["tags"] is None:
        update_data["tags"] = []
    if "capabilities" in update_data and not update_data["capabilities"]:
        update_data["capabilities"] = DEFAULT_CAPABILITIES.copy()

    updated = repo.update(robot_id, update_data)  # JSONRepository.update -> JSONDatabase.update
    if not updated:
        raise HTTPException(status_code=500, detail="Erreur lors de la mise à jour")

    robot = _robot_db_to_schema(updated)

    await manager.broadcast_to_type({
        "type": "robot_updated",
        "robot": robot.model_dump() if hasattr(robot, "model_dump") else robot.dict()
    }, "dashboard")

    return robot


@router.delete("/{robot_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_robot(robot_id: str):
    repo = _robots_repo()
    _ = _get_by_id_or_404(robot_id)

    ok = repo.delete(robot_id)
    if not ok:
        raise HTTPException(status_code=500, detail="Suppression impossible")

    await manager.broadcast_to_type({
        "type": "robot_deleted",
        "robot_id": robot_id
    }, "dashboard")

    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ==================== Commandes (start/stop/charge) ====================

@router.post("/{robot_id}/commands", response_model=Dict[str, Any])
async def send_robot_command(robot_id: str, command: RobotCommand):
    repo = _robots_repo()
    db_robot = _get_by_id_or_404(robot_id)

    command_id = f"cmd_{uuid.uuid4().hex[:8]}"

    if command.action == "start_mission":
        update_data = {"status": "on_mission"}
        response_msg = "Mission démarrée"
    elif command.action == "stop_mission":
        update_data = {"status": "idle"}
        response_msg = "Mission arrêtée"
    elif command.action == "charge":
        update_data = {
            "status": "charging",
            "battery_level": min(100, getattr(db_robot, "battery_level", 0) + 20)
        }
        response_msg = "Charge démarrée"
    else:
        raise HTTPException(status_code=400, detail=f"Commande inconnue: {command.action}")

    updated = repo.update(robot_id, update_data)
    if not updated:
        raise HTTPException(status_code=500, detail="Erreur lors de la mise à jour du robot")

    robot = _robot_db_to_schema(updated)

    response = {
        "command_id": command_id,
        "robot_id": robot_id,
        "action": command.action,
        "success": True,
        "message": response_msg,
        "robot": robot.model_dump() if hasattr(robot, "model_dump") else robot.dict(),
        "timestamp": datetime.utcnow().isoformat()
    }

    await manager.broadcast_to_type({
        "type": "robot_command_response",
        "data": response
    }, "dashboard")

    return response


# ==================== Maintenance ====================

@router.post("/{robot_id}/maintenance/start")
async def start_maintenance(robot_id: str):
    repo = _robots_repo()
    _ = _get_by_id_or_404(robot_id)

    update_data = {
        "status": "maintenance",
        "last_maintenance": datetime.utcnow().isoformat()
    }
    updated = repo.update(robot_id, update_data)
    if not updated:
        raise HTTPException(status_code=500, detail="Erreur maintenance")

    robot = _robot_db_to_schema(updated)

    await manager.broadcast_to_type({
        "type": "robot_updated",
        "robot": robot.model_dump() if hasattr(robot, "model_dump") else robot.dict()
    }, "dashboard")

    return {
        "message": "Maintenance démarrée",
        "robot": robot.model_dump() if hasattr(robot, "model_dump") else robot.dict()
    }

# backend/src/routes/robots_extended.py - MODIFICATIONS
from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from datetime import datetime

from src.models.schemas import Robot, RobotCreate, RobotUpdate, RobotCommand, ApiResponse
from src.services.robot_service import robot_service  # CHANGÉ ICI
from src.services.websocket_manager import manager
from src.database import get_database

router = APIRouter(prefix="/robots", tags=["robots-advanced"])

@router.get("/v2/", response_model=ApiResponse)
async def get_robots_enriched(
    status: Optional[str] = None,
    min_battery: Optional[int] = None,
    capability: Optional[str] = None,
    include_metrics: bool = True
):
    """Récupérer tous les robots avec données enrichies"""
    try:
        # Priorité à la base de données
        robots_repo = get_database("robots_repo")
        
        if robots_repo:
            # Utiliser la base de données
            db_robots = robots_repo.read_all
            # Convertir en format enrichi
            robots = []
            for robot_db in db_robots:
                robot_dict = robot_db.model_dump() if hasattr(robot_db, 'model_dump') else robot_db.dict()
                robots.append({
                    **robot_dict,
                    "enriched_data": {
                        "operational_metrics": {
                            "efficiency": 85.5,
                            "last_error": None,
                            "health_score": 95
                        },
                        "maintenance_schedule": {
                            "next_maintenance": (datetime.utcnow() + timedelta(days=7)).isoformat(),
                            "last_check": datetime.utcnow().isoformat()
                        }
                    }
                })
        else:
            # Fallback sur le service en mémoire
            robots_data = robot_service.get_all_robots()
            robots = []
            for robot in robots_data:
                robot_dict = robot.model_dump() if hasattr(robot, 'model_dump') else robot.dict()
                robots.append({
                    **robot_dict,
                    "enriched_data": {
                        "operational_metrics": {
                            "efficiency": 85.5,
                            "last_error": None,
                            "health_score": 95
                        },
                        "maintenance_schedule": {
                            "next_maintenance": (datetime.utcnow() + timedelta(days=7)).isoformat(),
                            "last_check": datetime.utcnow().isoformat()
                        }
                    }
                })
        
        # Appliquer les filtres
        if status:
            robots = [r for r in robots if r.get("status") == status]
        
        if min_battery is not None:
            robots = [r for r in robots if r.get("battery_level", 0) >= min_battery]
        
        if capability:
            robots = [r for r in robots if capability in (r.get("capabilities", []))]
        
        return ApiResponse(
            data=robots,
            message=f"{len(robots)} robots trouvés",
            metadata={
                "total": len(robots),
                "with_enriched_data": include_metrics
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur: {str(e)}")

# ... autres routes modifiées de la même manière
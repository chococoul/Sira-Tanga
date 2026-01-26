# backend/src/services/robot_service.py - VERSION SANS DONNÉES DE SIMULATION
import asyncio
from datetime import datetime
from typing import List, Dict, Any, Optional
from src.models.schemas import Robot, Mission, Alert

class RobotService:
    def __init__(self):
        # Stockage en mémoire pour le développement
        # En production, ces données viendraient de la base de données
        self.robots: Dict[str, Robot] = {}
        self.missions: Dict[str, Mission] = {}
        self.alerts: List[Alert] = []
        
        # Pas d'initialisation de données de test
        # Les données seront créées via les endpoints API
    
    # ==================== MÉTHODES ROBOTS ====================
    
    def get_all_robots(self) -> List[Robot]:
        """Récupérer tous les robots"""
        return list(self.robots.values())
    
    def get_robot_by_id(self, robot_id: str) -> Optional[Robot]:
        """Récupérer un robot par son ID"""
        return self.robots.get(robot_id)
    
    def create_robot(self, robot_data: Dict[str, Any]) -> Robot:
        """Créer un nouveau robot"""
        from src.models.schemas import RobotCreate
        
        # Générer un ID unique
        import uuid
        robot_id = f"robot_{uuid.uuid4().hex[:8]}"
        
        # Créer l'objet Robot
        robot = Robot(
            id=robot_id,
            name=robot_data.get('name', 'Nouveau Robot'),
            battery_level=robot_data.get('battery_level', 100.0),
            status=robot_data.get('status', 'idle'),
            latitude=robot_data.get('latitude', 12.65),
            longitude=robot_data.get('longitude', -8.0),
            created_at=datetime.utcnow(),
            last_maintenance=datetime.utcnow(),
            # Champs optionnels
            model=robot_data.get('model', 'Sira-Tanga V1'),
            battery=robot_data.get('battery_level', 100.0),
            lat=robot_data.get('latitude', 12.65),
            lon=robot_data.get('longitude', -8.0),
            systems=robot_data.get('systems', {
                "cleaning": "operational",
                "navigation": "operational",
                "communication": "operational",
                "sensors": "operational"
            }),
            metrics=robot_data.get('metrics', {
                "total_distance": 0.0,
                "total_missions": 0,
                "uptime": 0.0,
                "last_mission_at": None
            }),
            capabilities=robot_data.get('capabilities', [
                "cleaning", "surveillance", "watering"
            ]),
            tags=robot_data.get('tags', []),
            metadata=robot_data.get('metadata', {})
        )
        
        # Stocker le robot
        self.robots[robot_id] = robot
        return robot
    
    def update_robot(self, robot_id: str, update_data: Dict[str, Any]) -> Optional[Robot]:
        """Mettre à jour un robot"""
        if robot_id not in self.robots:
            return None
        
        robot = self.robots[robot_id]
        
        # Mettre à jour les champs
        for field, value in update_data.items():
            if value is not None and hasattr(robot, field):
                setattr(robot, field, value)
        
        # Mettre à jour le timestamp
        robot.last_communication = datetime.utcnow()
        
        return robot
    
    def delete_robot(self, robot_id: str) -> bool:
        """Supprimer un robot"""
        if robot_id in self.robots:
            del self.robots[robot_id]
            return True
        return False
    
    # ==================== MÉTHODES MISSIONS ====================
    
    def get_all_missions(self) -> List[Mission]:
        """Récupérer toutes les missions"""
        return list(self.missions.values())
    
    def get_mission_by_id(self, mission_id: str) -> Optional[Mission]:
        """Récupérer une mission par son ID"""
        return self.missions.get(mission_id)
    
    def create_mission(self, mission_data: Dict[str, Any]) -> Mission:
        """Créer une nouvelle mission"""
        import uuid
        mission_id = f"mission_{uuid.uuid4().hex[:8]}"
        now = datetime.utcnow()
        
        mission = Mission(
            id=mission_id,
            name=mission_data.get('name', 'Nouvelle Mission'),
            type=mission_data.get('type', 'cleaning'),
            priority=mission_data.get('priority', 'medium'),
            status=mission_data.get('status', 'pending'),
            robot_id=mission_data.get('robot_id'),
            robot_name=mission_data.get('robot_name'),
            scheduled_for=mission_data.get('scheduled_for', now),
            estimated_duration=mission_data.get('estimated_duration', 60),
            created_at=now,
            updated_at=now,
            # Champs optionnels
            description=mission_data.get('description'),
            started_at=mission_data.get('started_at'),
            completed_at=mission_data.get('completed_at'),
            actual_duration=mission_data.get('actual_duration'),
            route_coordinates=mission_data.get('route_coordinates'),
            area=mission_data.get('area'),
            mission_data=mission_data.get('mission_data'),
            created_by=mission_data.get('created_by', 'system'),
            notes=mission_data.get('notes'),
            tags=mission_data.get('tags', [])
        )
        
        self.missions[mission_id] = mission
        return mission
    
    # ==================== MÉTHODES ALERTES ====================
    
    def get_all_alerts(self) -> List[Alert]:
        """Récupérer toutes les alertes"""
        return self.alerts
    
    def create_alert(self, alert_data: Dict[str, Any]) -> Alert:
        """Créer une nouvelle alerte"""
        import uuid
        alert_id = f"alert_{uuid.uuid4().hex[:8]}"
        now = datetime.utcnow()
        
        alert = Alert(
            id=alert_id,
            type=alert_data.get('type', 'waste'),
            severity=alert_data.get('severity', 'medium'),
            title=alert_data.get('title', 'Nouvelle Alerte'),
            message=alert_data.get('message', 'Alerte détectée'),
            location=alert_data.get('location', {"lat": 12.65, "lon": -8.0}),
            detected_at=now,
            updated_at=now,
            # Champs optionnels
            location_structured=alert_data.get('location_structured'),
            status=alert_data.get('status', 'active'),
            is_resolved=alert_data.get('is_resolved', False),
            resolved_at=alert_data.get('resolved_at'),
            robot_id=alert_data.get('robot_id'),
            mission_id=alert_data.get('mission_id'),
            acknowledged_by=alert_data.get('acknowledged_by'),
            acknowledged_at=alert_data.get('acknowledged_at'),
            resolved_by=alert_data.get('resolved_by'),
            details=alert_data.get('details'),
            confidence=alert_data.get('confidence', 1.0),
            source=alert_data.get('source', 'system'),
            evidence=alert_data.get('evidence'),
            tags=alert_data.get('tags', [])
        )
        
        self.alerts.append(alert)
        return alert
    
    # ==================== MÉTHODES UTILITAIRES ====================
    
    def get_robots_summary(self) -> Dict[str, Any]:
        """Récupérer un résumé des robots"""
        robots = self.get_all_robots()
        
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
    
    def execute_robot_command(self, robot_id: str, command: Dict[str, Any]) -> Dict[str, Any]:
        """Exécuter une commande sur un robot"""
        robot = self.get_robot_by_id(robot_id)
        if not robot:
            return {"success": False, "error": "Robot non trouvé"}
        
        action = command.get('action')
        command_id = f"cmd_{uuid.uuid4().hex[:8]}"
        
        if action == "start_mission":
            robot.status = "on_mission"
            response_msg = "Mission démarrée"
        elif action == "stop_mission":
            robot.status = "idle"
            response_msg = "Mission arrêtée"
        elif action == "charge":
            robot.status = "charging"
            robot.battery_level = min(100, robot.battery_level + 20)
            response_msg = "Charge démarrée"
        else:
            return {"success": False, "error": f"Commande inconnue: {action}"}
        
        robot.last_communication = datetime.utcnow()
        
        return {
            "success": True,
            "command_id": command_id,
            "message": response_msg,
            "robot": robot.dict() if hasattr(robot, 'dict') else robot.model_dump(),
            "timestamp": datetime.utcnow().isoformat()
        }

# Instance globale
robot_service = RobotService()
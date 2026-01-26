"""
Données de démonstration pour initialiser la base de données.
"""
from datetime import datetime, timedelta
from .models import RobotCreateDB, MissionCreateDB, AlertCreateDB

def create_demo_robots():
    """Retourne une liste de robots de démonstration."""
    return [
        RobotCreateDB(
            name="Sira-Tanga Alpha",
            battery_level=85.5,
            status="idle",
            latitude=12.65,
            longitude=-8.0,
            model="Sira-Tanga V1",
            systems={
                "cleaning": "operational",
                "navigation": "operational",
                "communication": "operational",
                "sensors": "operational"
            },
            tags=["cleaning", "surveillance"]
        ),
        RobotCreateDB(
            name="Sira-Tanga Beta",
            battery_level=42.0,
            status="on_mission",
            latitude=12.66,
            longitude=-8.01,
            model="Sira-Tanga V1",
            systems={
                "cleaning": "operational",
                "navigation": "degraded",
                "communication": "operational",
                "sensors": "operational"
            },
            tags=["cleaning", "watering"]
        ),
        RobotCreateDB(
            name="Sira-Tanga Gamma",
            battery_level=100.0,
            status="charging",
            latitude=12.64,
            longitude=-7.99,
            model="Sira-Tanga V1",
            systems={
                "cleaning": "maintenance",
                "navigation": "operational",
                "communication": "offline",
                "sensors": "operational"
            },
            tags=["surveillance", "emergency"]
        )
    ]

def create_demo_missions(robot_ids):
    """Retourne une liste de missions de démonstration."""
    return [
        MissionCreateDB(
            name="Nettoyage Marché Banconi",
            description="Nettoyage quotidien du marché central",
            mission_type="cleaning",
            priority="high",
            scheduled_for=datetime.utcnow() + timedelta(hours=2),
            estimated_duration=120,
            robot_id=robot_ids[0] if robot_ids else None,
            mission_data={  # AJOUTEZ CE CHAMP
                "zone": "Marché Banconi",
                "cleaning_type": "daily",
                "estimated_waste": "50kg",
                "equipment": ["balai", "collecteur"]
            },
            tags=["market", "daily", "cleaning"]
        ),
        MissionCreateDB(
            name="Surveillance Quartier Résidentiel",
            description="Surveillance nocturne du quartier ACI",
            mission_type="surveillance",
            priority="medium",
            scheduled_for=datetime.utcnow() + timedelta(days=1),
            estimated_duration=180,
            robot_id=robot_ids[1] if len(robot_ids) > 1 else None,
            mission_data={  # AJOUTEZ CE CHAMP
                "zone": "Quartier ACI",
                "surveillance_type": "nocturne",
                "cameras_active": True,
                "patrol_schedule": "22:00-06:00"
            },
            tags=["night", "security", "surveillance"]
        )
    ]

def create_demo_alerts():
    """Retourne une liste d'alertes de démonstration."""
    return [
        AlertCreateDB(
            title="Déchets accumulés",
            message="Déchets accumulés détectés près du marché",
            alert_type="waste",
            severity="medium",
            location={"lat": 12.651, "lon": -8.002},
            zone="Marché Banconi",
            details={
                "waste_type": "organic",
                "estimated_volume": "50kg",
                "urgency": "medium"
            },
            tags=["waste", "cleaning", "urgent"]
        ),
        AlertCreateDB(
            title="Activité suspecte",
            message="Activité suspecte détectée dans le quartier résidentiel",
            alert_type="security",
            severity="high",
            location={"lat": 12.649, "lon": -7.998},
            zone="Quartier ACI",
            details={
                "activity_type": "unauthorized_entry",
                "time": "02:30",
                "recommendation": "patrol_verification"
            },
            tags=["security", "surveillance", "urgent"]
        )
    ]

def populate_demo_data(robots_repo, missions_repo, alerts_repo):
    """Remplit les bases de données avec des données de démonstration."""
    print("📊 Initialisation des données de démonstration...")
    
    try:
        # Créer les robots
        demo_robots = create_demo_robots()
        
        # Utiliser create au lieu de bulk_create si cette méthode n'existe pas
        created_robots = []
        for robot_data in demo_robots:
            robot = robots_repo.create(robot_data)
            created_robots.append(robot)
        
        robot_ids = [robot.id for robot in created_robots]
        
        # Créer les missions
        demo_missions = create_demo_missions(robot_ids)
        created_missions = []
        for mission_data in demo_missions:
            mission = missions_repo.create(mission_data)
            created_missions.append(mission)
        
        # Créer les alertes
        demo_alerts = create_demo_alerts()
        created_alerts = []
        for alert_data in demo_alerts:
            alert = alerts_repo.create(alert_data)
            created_alerts.append(alert)
        
        print(f"✅ Données de démonstration initialisées:")
        print(f"   🤖 Robots: {len(created_robots)}")
        print(f"   🎯 Missions: {len(created_missions)}")
        print(f"   ⚠️ Alertes: {len(created_alerts)}")
        
        return {
            "robots": created_robots,
            "missions": created_missions,
            "alerts": created_alerts
        }
        
    except Exception as e:
        print(f"❌ Erreur lors de l'initialisation des données: {e}")
        raise
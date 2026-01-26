"""
Package de base de données pour le projet Sira Tanga.
"""
import sys
from pathlib import Path

# Variables globales
robots_db = None
missions_db = None
alerts_db = None
robots_repo = None
missions_repo = None
alerts_repo = None

def init_databases(data_dir: str = "data"):
    """Initialise toutes les bases de données."""
    global robots_db, missions_db, alerts_db
    global robots_repo, missions_repo, alerts_repo
    
    print(f"📁 Initialisation des bases de données dans: {data_dir}")
    
    try:
        # Importer ici pour éviter les problèmes circulaires
        from .json_db import JSONDatabase
        from .models import RobotDB, MissionDB, AlertDB
        from .repository import JSONRepository
        from .demo_data import populate_demo_data
        
        # Créer le dossier de données
        Path(data_dir).mkdir(exist_ok=True)
        
        print("✅ Création des bases de données JSON...")
        
        # Créer les bases de données
        robots_db = JSONDatabase("robots", RobotDB)
        missions_db = JSONDatabase("missions", MissionDB)
        alerts_db = JSONDatabase("alerts", AlertDB)
        
        print(f"   🤖 Base robots créée: {robots_db}")
        print(f"   🎯 Base missions créée: {missions_db}")
        print(f"   ⚠️ Base alerts créée: {alerts_db}")
        
        # Créer les repositories
        robots_repo = JSONRepository(robots_db, RobotDB)
        missions_repo = JSONRepository(missions_db, MissionDB)
        alerts_repo = JSONRepository(alerts_db, AlertDB)
        
        print(f"✅ Repositories créés:")
        print(f"   🤖 Repository robots: {robots_repo}")
        print(f"   🎯 Repository missions: {missions_repo}")
        print(f"   ⚠️ Repository alerts: {alerts_repo}")
        
        # Vérifier si les bases sont vides et ajouter des données de démonstration
        if robots_db.count() == 0:
            print("📊 Peuplement avec données de démo...")
            populate_demo_data(robots_repo, missions_repo, alerts_repo)
        else:
            print(f"✅ Données existantes chargées:")
            print(f"   🤖 Robots: {robots_db.count()} entrées")
            print(f"   🎯 Missions: {missions_db.count()} entrées")
            print(f"   ⚠️ Alertes: {alerts_db.count()} entrées")
        
        # Debug: afficher les types
        print(f"✅ Types des repositories:")
        print(f"   robots_repo type: {type(robots_repo)}")
        print(f"   missions_repo type: {type(missions_repo)}")
        print(f"   alerts_repo type: {type(alerts_repo)}")
        
        return {
            "status": "initialized",
            "data_dir": data_dir,
            "robots": robots_db,
            "missions": missions_db,
            "alerts": alerts_db,
            "robots_repo": robots_repo,
            "missions_repo": missions_repo,
            "alerts_repo": alerts_repo
        }
        
    except Exception as e:
        print(f"❌ Erreur d'initialisation database: {e}")
        import traceback
        traceback.print_exc()
        
        # Mode de secours
        return {
            "status": "error",
            "message": f"Erreur base de données: {str(e)}",
            "error": str(e)
        }

def get_database(collection: str):
    """Récupère une base de données par nom de collection."""
    databases = {
        "robots": robots_db,
        "missions": missions_db,
        "alerts": alerts_db,
        "robots_repo": robots_repo,
        "missions_repo": missions_repo,
        "alerts_repo": alerts_repo,
    }
    
    result = databases.get(collection)
    print(f"🔍 get_database('{collection}') = {result}")
    print(f"   Type: {type(result) if result else 'None'}")
    
    return result

# Export
__all__ = [
    'init_databases',
    'get_database',
    'robots_db', 'missions_db', 'alerts_db',
    'robots_repo', 'missions_repo', 'alerts_repo',
]

__version__ = "1.0.0"
__author__ = "Sira Tanga Team"
__description__ = "Système de persistance pour le projet Sira Tanga"
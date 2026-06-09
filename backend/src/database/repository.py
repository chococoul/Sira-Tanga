# """
# Pattern Repository pour les opérations CRUD avec JSONDatabase.
# """
# from typing import List, Optional, Type, TypeVar, Generic, Dict, Any
# from datetime import datetime

# T = TypeVar('T')  # Type du modèle
# C = TypeVar('C')  # Type pour création
# U = TypeVar('U')  # Type pour mise à jour

# class JSONRepository(Generic[T, C, U]):
#     """Repository utilisant JSONDatabase pour les opérations CRUD."""
    
#     def __init__(self, database, model_class: Type[T]):
#         self.db = database
#         self.model_class = model_class
    
#     def create(self, data: C) -> T:
#         """Crée une nouvelle entrée."""
#         # Convertir les données de création en dict
#         if hasattr(data, 'dict'):
#             data_dict = data.dict()
#         else:
#             data_dict = dict(data)
        
#         # Créer l'instance du modèle
#         model_instance = self.model_class(**data_dict)
        
#         # Sauvegarder dans la base de données
#         return self.db.create(model_instance)
    
#     def read(self, item_id: str) -> Optional[T]:
#         """Lit une entrée par ID."""
#         return self.db.get_by_id(item_id)
    
#     def read_all(self, limit: int = 100, skip: int = 0) -> List[T]:
#         """Lit toutes les entrées avec pagination."""
#         return self.db.get_all(limit=limit, skip=skip)
    
#     def update(self, item_id: str, data: U) -> Optional[T]:
#         """Met à jour une entrée."""
#         # Convertir en dict
#         if hasattr(data, 'dict'):
#             update_data = data.dict(exclude_unset=True)
#         else:
#             update_data = dict(data)
        
#         return self.db.update(item_id, update_data)
    
#     def delete(self, item_id: str) -> bool:
#         """Supprime une entrée."""
#         return self.db.delete(item_id)
    
#     def find(self, **filters) -> List[T]:
#         """Trouve des entrées selon des filtres."""
#         return self.db.filter(**filters)
    
#     def search(self, field: str, value: Any) -> List[T]:
#         """Recherche par champ et valeur."""
#         return self.db.search(field, value)
    
#     def count(self) -> int:
#         """Compte le nombre total d'entrées."""
#         return self.db.count()
    
#     def get_recent(self, limit: int = 10) -> List[T]:
#         """Récupère les entrées les plus récentes."""
#         all_items = self.read_all()
#         sorted_items = sorted(
#             all_items, 
#             key=lambda x: getattr(x, 'created_at', datetime.min), 
#             reverse=True
#         )
#         return sorted_items[:limit]
    
#     def exists(self, item_id: str) -> bool:
#         """Vérifie si une entrée existe."""
#         return self.read(item_id) is not None
    
#     def bulk_create(self, items: List[C]) -> List[T]:
#         """Crée plusieurs entrées en une seule opération."""
#         results = []
#         for item in items:
#             results.append(self.create(item))
#         return results
    
#     def update_many(self, filter_criteria: Dict[str, Any], update_data: Dict[str, Any]) -> int:
#         """Met à jour plusieurs entrées."""
#         items_to_update = self.find(**filter_criteria)
#         updated_count = 0
        
#         for item in items_to_update:
#             if self.update(item.id, update_data):
#                 updated_count += 1
        
#         return updated_count
    
#     def delete_many(self, filter_criteria: Dict[str, Any]) -> int:
#         """Supprime plusieurs entrées."""
#         items_to_delete = self.find(**filter_criteria)
#         deleted_count = 0
        
#         for item in items_to_delete:
#             if self.delete(item.id):
#                 deleted_count += 1
        
#         return deleted_count


# # ============ FONCTIONS D'INITIALISATION ============

# def init_repositories(data_dir: str = "data"):
#     """Initialise tous les repositories."""
#     from .json_db import JSONDatabase
#     from .models import RobotDB, MissionDB, AlertDB
    
#     # Créer les bases de données
#     robots_db = JSONDatabase("robots", RobotDB)
#     missions_db = JSONDatabase("missions", MissionDB)
#     alerts_db = JSONDatabase("alerts", AlertDB)
    
#     # Créer les repositories
#     robots_repo = JSONRepository(robots_db, RobotDB)
#     missions_repo = JSONRepository(missions_db, MissionDB)
#     alerts_repo = JSONRepository(alerts_db, AlertDB)
    
#     return robots_repo, missions_repo, alerts_repo


# def get_repository(collection: str):
#     """Récupère un repository par nom de collection."""
#     from . import robots_repo, missions_repo, alerts_repo
    
#     repositories = {
#         "robots": robots_repo,
#         "missions": missions_repo,
#         "alerts": alerts_repo,
#     }
    
#     return repositories.get(collection)


# # ============ RÉPOSITORIES SPÉCIALISÉS ============

# class RobotRepository(JSONRepository):
#     """Repository spécialisé pour les robots."""
    
#     def get_available_robots(self) -> List[T]:
#         """Récupère tous les robots disponibles (idle ou charging)."""
#         return self.find(status__in=["idle", "charging"])
    
#     def get_robots_by_status(self, status: str) -> List[T]:
#         """Récupère les robots par statut."""
#         return self.find(status=status)
    
#     def get_low_battery_robots(self, threshold: float = 20.0) -> List[T]:
#         """Récupère les robots avec batterie faible."""
#         all_robots = self.read_all()
#         return [r for r in all_robots if r.battery_level < threshold]
    
#     def update_battery(self, robot_id: str, battery_level: float) -> Optional[T]:
#         """Met à jour le niveau de batterie d'un robot."""
#         return self.update(robot_id, {"battery_level": battery_level})


# class MissionRepository(JSONRepository):
#     """Repository spécialisé pour les missions."""
    
#     def get_active_missions(self) -> List[T]:
#         """Récupère les missions actives."""
#         return self.find(status="in_progress")
    
#     def get_pending_missions(self) -> List[T]:
#         """Récupère les missions en attente."""
#         return self.find(status="pending")
    
#     def get_completed_missions(self) -> List[T]:
#         """Récupère les missions complétées."""
#         return self.find(status="completed")
    
#     def get_missions_by_robot(self, robot_id: str) -> List[T]:
#         """Récupère les missions d'un robot spécifique."""
#         return self.find(robot_id=robot_id)
    
#     def start_mission(self, mission_id: str) -> Optional[T]:
#         """Démarre une mission."""
#         return self.update(mission_id, {
#             "status": "in_progress",
#             "started_at": datetime.utcnow().isoformat()
#         })
    
#     def complete_mission(self, mission_id: str, results: Dict[str, Any] = None) -> Optional[T]:
#         """Termine une mission."""
#         update_data = {
#             "status": "completed",
#             "completed_at": datetime.utcnow().isoformat()
#         }
#         if results:
#             update_data["results"] = results
        
#         return self.update(mission_id, update_data)


# class AlertRepository(JSONRepository):
#     """Repository spécialisé pour les alertes."""
    
#     def get_active_alerts(self) -> List[T]:
#         """Récupère les alertes actives."""
#         return self.find(status="active", is_resolved=False)
    
#     def get_resolved_alerts(self) -> List[T]:
#         """Récupère les alertes résolues."""
#         return self.find(is_resolved=True)
    
#     def get_alerts_by_severity(self, severity: str) -> List[T]:
#         """Récupère les alertes par sévérité."""
#         return self.find(severity=severity)
    
#     def get_alerts_by_type(self, alert_type: str) -> List[T]:
#         """Récupère les alertes par type."""
#         return self.find(alert_type=alert_type)
    
#     def acknowledge_alert(self, alert_id: str, acknowledged_by: str) -> Optional[T]:
#         """Marque une alerte comme acquittée."""
#         return self.update(alert_id, {
#             "status": "acknowledged",
#             "acknowledged_by": acknowledged_by,
#             "acknowledged_at": datetime.utcnow().isoformat()
#         })
    
#     def resolve_alert(self, alert_id: str, resolved_by: str) -> Optional[T]:
#         """Marque une alerte comme résolue."""
#         return self.update(alert_id, {
#             "status": "resolved",
#             "is_resolved": True,
#             "resolved_by": resolved_by,
#             "resolved_at": datetime.utcnow().isoformat()
#         })


# # ============ INITIALISATION GLOBALE ============

# # Ces variables seront initialisées par init_databases
# robot_repository: RobotRepository = None
# mission_repository: MissionRepository = None
# alert_repository: AlertRepository = None

# def init_specialized_repositories():
#     """Initialise les repositories spécialisés."""
#     global robot_repository, mission_repository, alert_repository
    
#     from . import robots_repo, missions_repo, alerts_repo
    
#     robot_repository = RobotRepository(robots_repo.db, robots_repo.model_class)
#     mission_repository = MissionRepository(missions_repo.db, missions_repo.model_class)
#     alert_repository = AlertRepository(alerts_repo.db, alerts_repo.model_class)
    
#     return {
#         "robot_repository": robot_repository,
#         "mission_repository": mission_repository,
#         "alert_repository": alert_repository
#     }


# # Export
# __all__ = [
#     'JSONRepository',
#     'RobotRepository',
#     'MissionRepository',
#     'AlertRepository',
#     'init_repositories',
#     'get_repository',
#     'init_specialized_repositories',
#     'robot_repository',
#     'mission_repository',
#     'alert_repository'
# ]

"""
Pattern Repository pour les opérations CRUD avec JSONDatabase.
"""
from typing import List, Optional, Type, TypeVar, Generic, Dict, Any
from datetime import datetime

T = TypeVar('T')  # Type du modèle
C = TypeVar('C')  # Type pour création
U = TypeVar('U')  # Type pour mise à jour

class JSONRepository(Generic[T, C, U]):
    """Repository utilisant JSONDatabase pour les opérations CRUD."""
    
    def __init__(self, database, model_class: Type[T]):
        self.db = database
        self.model_class = model_class
    
    def create(self, data: C) -> T:
        """Crée une nouvelle entrée."""
        # Convertir les données de création en dict
        if hasattr(data, 'dict'):
            data_dict = data.dict()
        else:
            data_dict = dict(data)
        
        # Créer l'instance du modèle
        model_instance = self.model_class(**data_dict)
        
        # Sauvegarder dans la base de données
        return self.db.create(model_instance)
    
    def read(self, item_id: str) -> Optional[T]:
        """Lit une entrée par ID."""
        return self.db.get_by_id(item_id)
    def get_by_id(self, item_id: str) -> Optional[T]:
        """Compatibilité avec alert routes."""
        return self.read(item_id)
    def read_all(self, limit: int = 100, skip: int = 0) -> List[T]:
        """Lit toutes les entrées avec pagination."""
        return self.db.get_all(limit=limit, skip=skip)
    
    def update(self, item_id: str, data: U) -> Optional[T]:
        """Met à jour une entrée."""
        # Convertir en dict
        if hasattr(data, 'dict'):
            update_data = data.dict(exclude_unset=True)
        else:
            update_data = dict(data)
        
        return self.db.update(item_id, update_data)
    
    def delete(self, item_id: str) -> bool:
        """Supprime une entrée."""
        return self.db.delete(item_id)
    
    def find(self, **filters) -> List[T]:
        """Trouve des entrées selon des filtres."""
        return self.db.filter(**filters)
    
    def search(self, field: str, value: Any) -> List[T]:
        """Recherche par champ et valeur."""
        return self.db.search(field, value)
    
    def count(self) -> int:
        """Compte le nombre total d'entrées."""
        return self.db.count()
    
    def get_recent(self, limit: int = 10) -> List[T]:
        """Récupère les entrées les plus récentes."""
        all_items = self.read_all()
        sorted_items = sorted(
            all_items, 
            key=lambda x: getattr(x, 'created_at', datetime.min), 
            reverse=True
        )
        return sorted_items[:limit]
    
    def exists(self, item_id: str) -> bool:
        """Vérifie si une entrée existe."""
        return self.read(item_id) is not None

# Remove everything after this point to avoid circular imports
# ============================================================
# Keep only the basic class, remove all functions below
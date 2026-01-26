# backend/src/database/models.py
from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid
import re

class BaseDBModel(BaseModel):
    """Modèle de base avec champs communs."""
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True
    
    class Config:
        json_encoders = {
            datetime: lambda dt: dt.isoformat()
        }
        from_attributes = True
    
    @validator('updated_at', pre=True, always=True)
    def update_timestamp(cls, v, values):
        """Met à jour automatiquement le timestamp."""
        return datetime.utcnow()


# ============ PATTERNS RÉUTILISABLES ============

STATUS_PATTERN = r"^(idle|on_mission|charging|maintenance|error)$"
MISSION_TYPE_PATTERN = r"^(cleaning|surveillance|watering|emergency|nettoyage|arrosage|urgence)$"
PRIORITY_PATTERN = r"^(low|medium|high|urgent|basse|normale|urgente|critique)$"
MISSION_STATUS_PATTERN = r"^(pending|in_progress|completed|cancelled|failed)$"
ALERT_TYPE_PATTERN = r"^(flood|waste|security|infrastructure|dechets|inondation|securite|robot|system)$"
ALERT_SEVERITY_PATTERN = r"^(low|medium|high|critical|info|warning|error)$"
ALERT_STATUS_PATTERN = r"^(active|acknowledged|resolved|closed)$"

# ============ ROBOTS ============

# class RobotDB(BaseDBModel):
#     """Modèle de robot pour la base de données."""
    
#     name: str
#     model: str = "Sira-Tanga V1"
#     battery_level: float = Field(100.0, ge=0, le=100)
#     status: str = Field("idle", pattern=STATUS_PATTERN)
#     latitude: float = Field(12.65, ge=-90, le=90)
#     longitude: float = Field(-8.0, ge=-180, le=180)
    
#     # Informations système
#     systems: Dict[str, str] = Field(default_factory=lambda: {
#         "cleaning": "operational",
#         "navigation": "operational",
#         "communication": "operational",
#         "sensors": "operational"
#     })
    
#     # Métriques
#     total_distance: float = 0.0
#     total_missions: int = 0
#     uptime_hours: float = 0.0
#     last_maintenance: Optional[datetime] = None
#     last_mission_at: Optional[datetime] = None
    
#     # Métadonnées
#     tags: List[str] = Field(default_factory=list)
#     metadata: Dict[str, Any] = Field(default_factory=dict)
# backend/src/database/models.py - AJOUTER DES CHAMPS OPTIONNELS

class RobotDB(BaseDBModel):
    """Modèle de robot pour la base de données."""
    
    name: str
    model: str = "Sira-Tanga V1"
    battery_level: float = Field(100.0, ge=0, le=100)
    status: str = Field("idle", pattern=STATUS_PATTERN)
    latitude: float = Field(12.65, ge=-90, le=90)
    longitude: float = Field(-8.0, ge=-180, le=180)
    
    # Informations système
    systems: Dict[str, str] = Field(default_factory=lambda: {
        "cleaning": "operational",
        "navigation": "operational",
        "communication": "operational",
        "sensors": "operational"
    })
    
    # Métriques
    total_distance: float = 0.0
    total_missions: int = 0
    uptime_hours: float = 0.0
    last_maintenance: Optional[datetime] = None
    last_mission_at: Optional[datetime] = None
    
    # Ajouter des champs pour la compatibilité avec le schéma API
    capabilities: Optional[List[str]] = Field(default_factory=lambda: ["cleaning", "surveillance", "watering"])
    
    # Métadonnées
    tags: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)

# class RobotCreateDB(BaseModel):
#     """Modèle pour créer un robot."""
    
#     name: str
#     model: Optional[str] = "Sira-Tanga V1"
#     battery_level: Optional[float] = 100.0
#     status: Optional[str] = "idle"
#     latitude: Optional[float] = 12.65
#     longitude: Optional[float] = -8.0
#     systems: Optional[Dict[str, str]] = None
#     tags: Optional[List[str]] = None

# Just update RobotCreateDB for now
class RobotCreateDB(BaseModel):
    name: str
    model: Optional[str] = "Sira-Tanga V1"
    battery_level: Optional[float] = 100.0
    status: Optional[str] = "idle"
    latitude: Optional[float] = 12.65
    longitude: Optional[float] = -8.0
    systems: Optional[Dict[str, str]] = Field(default_factory=lambda: {
        "cleaning": "operational",
        "navigation": "operational",
        "communication": "operational",
        "sensors": "operational"
    })
    tags: Optional[List[str]] = Field(default_factory=list)
    capabilities: Optional[List[str]] = Field(default_factory=lambda: ["cleaning", "surveillance", "watering"])
class RobotUpdateDB(BaseModel):
    """Modèle pour mettre à jour un robot."""
    
    name: Optional[str] = None
    model: Optional[str] = None
    battery_level: Optional[float] = None
    status: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    systems: Optional[Dict[str, str]] = None
    total_distance: Optional[float] = None
    total_missions: Optional[int] = None
    uptime_hours: Optional[float] = None
    last_maintenance: Optional[datetime] = None
    last_mission_at: Optional[datetime] = None
    tags: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None


# ============ MISSIONS ============

class MissionDB(BaseDBModel):
    """Modèle de mission pour la base de données."""
    
    name: str
    description: Optional[str] = None
    mission_type: str = Field(..., pattern=MISSION_TYPE_PATTERN)
    priority: str = Field("medium", pattern=PRIORITY_PATTERN)
    status: str = Field("pending", pattern=MISSION_STATUS_PATTERN)
    
    # Références
    robot_id: Optional[str] = None
    created_by: str = "system"
    
    # Planification
    scheduled_for: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    estimated_duration: int  # minutes
    actual_duration: Optional[int] = None
    
    # Localisation
    route_coordinates: Optional[List[Dict[str, float]]] = None
    area_polygon: Optional[List[Dict[str, float]]] = None
    
    # Données de mission - CORRECTION: rendre nullable pour la compatibilité
    mission_data: Optional[Dict[str, Any]] = Field(default_factory=dict)
    
    results: Optional[Dict[str, Any]] = None
    
    # Métadonnées
    tags: List[str] = Field(default_factory=list)
    notes: Optional[str] = None


class MissionCreateDB(BaseModel):
    """Modèle pour créer une mission."""
    
    name: str
    description: Optional[str] = None
    mission_type: str
    priority: Optional[str] = "medium"
    robot_id: Optional[str] = None
    scheduled_for: datetime
    estimated_duration: int
    route_coordinates: Optional[List[Dict[str, float]]] = None
    area_polygon: Optional[List[Dict[str, float]]] = None
    mission_data: Optional[Dict[str, Any]] = None
    tags: Optional[List[str]] = None


class MissionUpdateDB(BaseModel):
    """Modèle pour mettre à jour une mission."""
    
    name: Optional[str] = None
    description: Optional[str] = None
    mission_type: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    robot_id: Optional[str] = None
    scheduled_for: Optional[datetime] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    estimated_duration: Optional[int] = None
    actual_duration: Optional[int] = None
    route_coordinates: Optional[List[Dict[str, float]]] = None
    area_polygon: Optional[List[Dict[str, float]]] = None
    mission_data: Optional[Dict[str, Any]] = None
    results: Optional[Dict[str, Any]] = None
    tags: Optional[List[str]] = None
    notes: Optional[str] = None
    is_active: Optional[bool] = None


# ============ ALERTES ============

class AlertDB(BaseDBModel):
    """Modèle d'alerte pour la base de données."""
    
    title: str
    message: str
    alert_type: str = Field(..., pattern=ALERT_TYPE_PATTERN)
    severity: str = Field("medium", pattern=ALERT_SEVERITY_PATTERN)
    
    # Localisation
    location: Dict[str, float] = Field(default_factory=lambda: {"lat": 12.65, "lon": -8.0})
    zone: Optional[str] = None
    address: Optional[str] = None
    
    # Statut
    status: str = Field("active", pattern=ALERT_STATUS_PATTERN)
    is_resolved: bool = False
    resolved_at: Optional[datetime] = None
    
    # Références
    robot_id: Optional[str] = None
    mission_id: Optional[str] = None
    detected_by: str = "system"
    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    resolved_by: Optional[str] = None
    
    # Données détaillées - CORRECTION: rendre nullable pour la compatibilité
    details: Optional[Dict[str, Any]] = Field(default_factory=dict)
    confidence: float = Field(1.0, ge=0.0, le=1.0)
    evidence: Optional[List[Dict[str, Any]]] = None
    
    # Métadonnées
    tags: List[str] = Field(default_factory=list)


class AlertCreateDB(BaseModel):
    """Modèle pour créer une alerte."""
    
    title: str
    message: str
    alert_type: str
    severity: Optional[str] = "medium"
    location: Optional[Dict[str, float]] = None
    zone: Optional[str] = None
    robot_id: Optional[str] = None
    mission_id: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    confidence: Optional[float] = 1.0
    tags: Optional[List[str]] = None


class AlertUpdateDB(BaseModel):
    """Modèle pour mettre à jour une alerte."""
    
    title: Optional[str] = None
    message: Optional[str] = None
    alert_type: Optional[str] = None
    severity: Optional[str] = None
    location: Optional[Dict[str, float]] = None
    zone: Optional[str] = None
    status: Optional[str] = None
    is_resolved: Optional[bool] = None
    resolved_at: Optional[datetime] = None
    robot_id: Optional[str] = None
    mission_id: Optional[str] = None
    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    resolved_by: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    confidence: Optional[float] = None
    evidence: Optional[List[Dict[str, Any]]] = None
    tags: Optional[List[str]] = None
    is_active: Optional[bool] = None
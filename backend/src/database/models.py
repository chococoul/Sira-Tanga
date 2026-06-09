
# backend/src/database/models.py
# from pydantic import BaseModel, Field, field_validator
from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid


# ========= PATTERNS REUTILISABLES =========
STATUS_PATTERN = r"^(idle|on_mission|charging|maintenance|error)$"

MISSION_TYPE_PATTERN = r"^(cleaning|surveillance|watering|emergency|nettoyage|arrosage|urgence)$"

PRIORITY_PATTERN = r"^(low|medium|high|urgent|basse|normale|urgente|critique)$"

MISSION_STATUS_PATTERN = r"^(pending|in_progress|completed|cancelled|failed)$"

ALERT_TYPE_PATTERN = r"^(flood|waste|security|infrastructure|dechets|inondation|securite|robot|system)$"

ALERT_SEVERITY_PATTERN = r"^(low|medium|high|critical|info|warning|error)$"

ALERT_STATUS_PATTERN = r"^(active|acknowledged|resolved|closed)$"

DEFAULT_SYSTEMS = {
    "cleaning": "operational",
    "navigation": "operational",
    "communication": "operational",
    "sensors": "operational"
}
DEFAULT_CAPABILITIES = ["cleaning", "surveillance", "watering"]


class BaseDBModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True

    class Config:
        from_attributes = True

    @validator("updated_at", pre=True, always=True)
    def _touch_updated_at(cls, v):
        return datetime.utcnow()


class RobotDB(BaseDBModel):
    name: str
    model: str = "Sira-Tanga V1"
    battery_level: float = Field(100.0, ge=0, le=100)
    status: str = "idle"
    latitude: float = Field(12.65, ge=-90, le=90)
    longitude: float = Field(-8.0, ge=-180, le=180)

    systems: Dict[str, str] = Field(default_factory=lambda: DEFAULT_SYSTEMS.copy())
    total_distance: float = 0.0
    total_missions: int = 0
    uptime_hours: float = 0.0
    last_maintenance: Optional[datetime] = None
    last_mission_at: Optional[datetime] = None

    capabilities: List[str] = Field(default_factory=lambda: DEFAULT_CAPABILITIES.copy())
    tags: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)

    
    @validator("systems", pre=True)
    def _db_coerce_systems(cls, v):
        return v or DEFAULT_SYSTEMS.copy()


    @validator("tags", "capabilities", pre=True)
    def _db_coerce_lists(cls, v):
        return v or []

class RobotCreateDB(BaseModel):
    name: str
    model: str = "Sira-Tanga V1"
    battery_level: float = 100.0
    status: str = "idle"
    latitude: float = 12.65
    longitude: float = -8.0

    systems: Dict[str, str] = Field(default_factory=lambda: DEFAULT_SYSTEMS.copy())
    tags: List[str] = Field(default_factory=list)
    capabilities: List[str] = Field(default_factory=lambda: DEFAULT_CAPABILITIES.copy())

    @validator("systems", pre=True)
    def _coerce_systems(cls, v):
        return v or DEFAULT_SYSTEMS.copy()

    @validator("tags", "capabilities", pre=True)
    @classmethod
    def _coerce_lists(cls, v):
        return v or []

class RobotUpdateDB(BaseModel):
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
    capabilities: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None


# ============ MISSIONS ============

# ============ MISSIONS (CLEAN VERSION) ============

class MissionDB(BaseDBModel):
    """
    Mission stored in the JSON database.
    Minimal subset required for robotics execution + scheduling.
    Fully aligned with the new Mission API model.
    """

    # Basic info
    name: str
    mission_type: str = Field(..., pattern=MISSION_TYPE_PATTERN)
    priority: str = Field("medium", pattern=PRIORITY_PATTERN)
    status: str = Field("pending", pattern=MISSION_STATUS_PATTERN)

    # Assignment
    robot_id: Optional[str] = None

    # Scheduling
    scheduled_for: datetime
    estimated_duration: int          # minutes
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    actual_duration: Optional[int] = None

    # Navigation
    route_coordinates: Optional[List[Dict[str, float]]] = None
    # area_polygon: Optional[Dict[str, Any]] = None

    # Location hierarchy
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    # Mission parameters sent to robots
    mission_data: Optional[Dict[str, Any]] = Field(default_factory=dict)
    is_public_data: bool = False # Si True, exportable via l'API Open Data pour les ONG
    class Config:
        from_attributes = True



class MissionCreateDB(BaseModel):
    """
    DB schema for mission creation (internal).
    Matches MissionCreate after field transformations.
    """

    name: str
    mission_type: str
    priority: Optional[str] = "medium"
    robot_id: Optional[str] = None

    scheduled_for: datetime
    estimated_duration: int
    route_coordinates: Optional[List[Dict[str, float]]] = None
    # area_polygon: Optional[Dict[str, Any]] = None

    # Location hierarchy
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    mission_data: Optional[Dict[str, Any]] = Field(default_factory=dict)



class MissionUpdateDB(BaseModel):
    """
    DB schema for mission partial updates.
    Matches MissionUpdate after transformations.
    """

    name: Optional[str] = None
    mission_type: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    robot_id: Optional[str] = None

    scheduled_for: Optional[datetime] = None
    estimated_duration: Optional[int] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    actual_duration: Optional[int] = None

    route_coordinates: Optional[List[Dict[str, float]]] = None
    # area_polygon: Optional[Dict[str, Any]] = None

    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    mission_data: Optional[Dict[str, Any]] = None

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
# --- AJOUT UNDP : INCLUSION DE GENRE & VULNÉRABILITÉ ---
    is_gender_sensitive: bool = False # True si l'alerte impacte la sécurité/sanité des femmes
    vulnerability_tags: List[str] = Field(default_factory=list) 
    # Exemples de tags : ["women_safety", "market_sanitation", "poor_lighting", "flood_risk"]
    is_public_data: bool = False # Si True, exportable via l'API Open Data pour les ONG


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
    # ============ LOCATIONS (DB) ============

class RegionDB(BaseDBModel):
    name: str

class RegionCreateDB(BaseModel):
    name: str

class RegionUpdateDB(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None


class TownDB(BaseDBModel):
    name: str
    region_id: str  # FK vers RegionDB.id

class TownCreateDB(BaseModel):
    name: str
    region_id: str

class TownUpdateDB(BaseModel):
    name: Optional[str] = None
    region_id: Optional[str] = None
    is_active: Optional[bool] = None


class DistrictDB(BaseDBModel):
    name: str
    town_id: str  # FK vers TownDB.id
    
    lat: Optional[float] = None
    lon: Optional[float] = None


class DistrictCreateDB(BaseModel):
    name: str
    town_id: str
    
    lat: Optional[float] = None
    lon: Optional[float] = None

class DistrictUpdateDB(BaseModel):
    name: Optional[str] = None
    town_id: Optional[str] = None
    
    lat: Optional[float] = None
    lon: Optional[float] = None

    is_active: Optional[bool] = None


    # ============================================================
# ✅ Pydantic OUT MODELS (API Response Models)
# ============================================================

class MissionOut(BaseModel):
    id: str
    name: str
    mission_type: str
    priority: str
    status: str

    scheduled_for: datetime
    estimated_duration: int

    robot_id: Optional[str] = None
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    mission_data: Optional[Dict[str, Any]] = None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AlertOut(BaseModel):
    id: str
    title: str
    message: str
    alert_type: str
    severity: str

    status: str
    is_resolved: bool

    robot_id: Optional[str] = None
    mission_id: Optional[str] = None
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    location: Optional[Dict[str, float]] = None
    details: Optional[Dict[str, Any]] = None
    tags: Optional[List[str]] = None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RobotOut(BaseModel):
    id: str
    name: str
    model: str
    status: str
    battery_level: float
    latitude: float
    longitude: float

    capabilities: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    systems: Optional[Dict[str, str]] = None

    total_distance: Optional[float] = None
    total_missions: Optional[int] = None
    uptime_hours: Optional[float] = None

    last_maintenance: Optional[datetime] = None
    last_mission_at: Optional[datetime] = None

    missions: List[MissionOut] = []
    alerts: List[AlertOut] = []

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


    # Ajoutez ceci à la fin de models.py

class CitizenReportDB(BaseModel):
    """
    UNDP Principle: Bridging the Civic Divide
    Stocke les signalements citoyens reçus via canaux Low-Tech (USSD/SMS)
    """
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Canal de communication Low-Tech
    channel: str = Field(..., pattern="^(ussd|sms|whatsapp)$")
    reporter_phone_hash: str  # Haché pour protéger la vie privée
    raw_message: str  # Message brut du citoyen
    
    # Langue du message
    language: str = Field(default="fr", pattern="^(fr|bm)$")  # Français ou Bambara
    
    # Résultats du parsing IA (NLP)
    parsed_intent: Optional[str] = None  # 'waste', 'flood', 'security', 'infrastructure'
    parsed_location_text: Optional[str] = None  # Texte de localisation extrait
    parsed_coordinates: Optional[Dict[str, float]] = None  # Coordonnées GPS
    
    # Localisation administrative
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None
    
    # Statut de traitement
    status: str = Field(default="pending", pattern="^(pending|converted|dismissed)$")
    converted_alert_id: Optional[str] = None  # Lien vers l'AlertDB créée
    
    # Métadonnées
    confidence_score: float = Field(default=0.0, ge=0.0, le=1.0)
    metadata: Dict[str, Any] = Field(default_factory=dict)
    
    is_active: bool = True


class CitizenReportCreateDB(BaseModel):
    """Pour créer un signalement citoyen"""
    channel: str
    reporter_phone_hash: str
    raw_message: str
    language: Optional[str] = "fr"
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

class CitizenReportUpdateDB(BaseModel):
    """Pour mettre à jour un signalement"""
    parsed_intent: Optional[str] = None
    parsed_location_text: Optional[str] = None
    parsed_coordinates: Optional[Dict[str, float]] = None
    status: Optional[str] = None
    converted_alert_id: Optional[str] = None
    confidence_score: Optional[float] = None
    is_active: Optional[bool] = None
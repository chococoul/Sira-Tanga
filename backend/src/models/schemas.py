# backend/src/models/schemas.py - VERSION COHÉRENTE
from __future__ import annotations
from uuid import UUID

from pydantic import BaseModel, Field, field_validator, model_validator
from typing import List, Dict, Any, Optional, Union, Literal
from datetime import datetime
from enum import Enum
from pydantic import EmailStr

class Coordinate(BaseModel):
    """Coordonnées géographiques - Pour compatibilité avec robot_service.py"""
    lat: float
    lon: float
    
    class Config:
        json_schema_extra = {
            "example": {
                "lat": 12.65,
                "lon": -8.0
            }
        }

# ==================== ENUMS ====================

class MissionType(str, Enum):
    CLEANING = "cleaning"
    SURVEILLANCE = "surveillance"
    WATERING = "watering"
    EMERGENCY = "emergency"
    NETTOYAGE = "nettoyage"
    ARROSAGE = "arrosage"
    URGENCE = "urgence"

class MissionPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"
    BASSE = "basse"
    NORMALE = "normale"
    URGENTE = "urgente"
    CRITIQUE = "critique"

class AlertType(str, Enum):
    FLOOD = "flood"
    WASTE = "waste"
    SECURITY = "security"
    INFRASTRUCTURE = "infrastructure"
    DECHETS = "dechets"
    INONDATION = "inondation"
    SECURITE = "securite"
    ROBOT = "robot"
    SYSTEME = "system"

class AlertSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"

# ==================== MODÈLES PRINCIPAUX ====================

class Robot(BaseModel):
    """Modèle Robot pour API - Compatible avec robot_db_to_schema dans robots.py"""
    id: str
    name: str
    model: Optional[str] = "Sira-Tanga V1"
    battery_level: float
    battery: Optional[float] = None  # Alias pour frontend
    status: str  # "idle", "on_mission", "charging", "maintenance", "error"
    latitude: float
    longitude: float
    lat: Optional[float] = None  # Alias
    lon: Optional[float] = None  # Alias
    
    # Champs structurés pour frontend
    position: Optional[Dict[str, Any]] = None
    
    # Systèmes et métriques
    systems: Optional[Dict[str, str]] = Field(default_factory=lambda: {
        "cleaning": "operational",
        "navigation": "operational",
        "communication": "operational",
        "sensors": "operational"
    })
    
    metrics: Optional[Dict[str, Any]] = Field(default_factory=lambda: {
        "total_distance": 0.0,
        "total_missions": 0,
        "uptime": 0,
        "last_mission_at": None
    })
    
    # Autres champs
    capabilities: Optional[List[str]] = Field(default_factory=lambda: [
        "cleaning", "surveillance", "watering"
    ])
    
    created_at: datetime
    last_maintenance: Optional[datetime] = None
    last_communication: Optional[datetime] = None
    
    # Champs supplémentaires pour compatibilité
    tags: Optional[List[str]] = Field(default_factory=list)
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)
    
    class Config:
        from_attributes = True
class RobotCreate(BaseModel):
    """Pour la création de robot - Compatible avec robot_create_to_db dans robots.py"""
    name: str
    battery_level: float = Field(100.0, ge=0, le=100)
    status: str = "idle"
    latitude: float = 12.65
    longitude: float = -8.0
    
    # Champs optionnels pour compatibilité avec robots.py
    model: Optional[str] = "Sira-Tanga V1"
    systems: Optional[Dict[str, str]] = None
    tags: Optional[List[str]] = None
    capabilities: Optional[List[str]] = None
    
    # Timestamps optionnels (seront gérés par le backend)
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    last_maintenance: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class RobotUpdate(BaseModel):
    """Pour la mise à jour de robot"""
    name: Optional[str] = None
    model: Optional[str] = None
    battery_level: Optional[float] = None
    status: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    systems: Optional[Dict[str, str]] = None
    position: Optional[Dict[str, Any]] = None
    last_maintenance: Optional[datetime] = None
    tags: Optional[List[str]] = None
    capabilities: Optional[List[str]] = None

class RobotCommand(BaseModel):
    """Pour les commandes robot"""
    action: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    parameters: Optional[Dict[str, Any]] = None


# ============================================================
#   MISSION AUTONOME – VERSION COMPLÈTE POUR ROBOTS INTELLIGENTS
# ============================================================



# ----------------------------
#   GEO & ENVIRONMENT MODELS
# ----------------------------

class LatLng(BaseModel):
    lat: float
    lng: float

class EnvironmentArea(BaseModel):
    mode: Literal['area']
    area: List[LatLng]
    semantic_layers: Optional[Dict[str, Any]] = None
    no_go_zones: Optional[List[List[LatLng]]] = None
    start_point: Optional[LatLng] = None

class EnvironmentPath(BaseModel):
    mode: Literal['path']
    path: List[LatLng]
    semantic_layers: Optional[Dict[str, Any]] = None
    no_go_zones: Optional[List[List[LatLng]]] = None
    start_point: Optional[LatLng] = None

class EnvironmentPoint(BaseModel):
    mode: Literal['point']
    point: LatLng
    semantic_layers: Optional[Dict[str, Any]] = None
    no_go_zones: Optional[List[List[LatLng]]] = None
    start_point: Optional[LatLng] = None

Environment = Union[EnvironmentArea, EnvironmentPath, EnvironmentPoint]

# ----------------------------
#   INTENT & BEHAVIOR MODELS
# ----------------------------

class Intent(BaseModel):
    task: Literal['cleaning', 'surveillance', 'watering', 'emergency']
    objective: Optional[str] = None
    kpis: Optional[Dict[str, float]] = None
    priority_policy: Optional[Literal['maximize_quality', 'minimize_time', 'balance_speed_and_energy']] = None

class Resources(BaseModel):
    tools: Optional[List[str]] = None
    consumables: Optional[Dict[str, float]] = None

class Constraints(BaseModel):
    time_window: Optional[Dict[str, datetime]] = None
    energy: Optional[Dict[str, float]] = None
    safety: Optional[Dict[str, float]] = None
    weather_policy: Optional[str] = None

class DecisionPolicy(BaseModel):
    planner: Literal['coverage', 'patrol', 'reactive'] = 'coverage'
    coverage: Optional[Dict[str, Any]] = None
    reactive_rules: Optional[List[Dict[str, Any]]] = None
    ml: Optional[Dict[str, Any]] = None

class Adaptation(BaseModel):
    replan_on: Optional[List[str]] = None
    fallbacks: Optional[List[Dict[str, str]]] = None
    escalation: Optional[Dict[str, Any]] = None

class Telemetry(BaseModel):
    report_interval_sec: Optional[int] = Field(default=30, ge=5, le=300)
    include: Optional[List[str]] = None
    snapshots: Optional[Dict[str, bool]] = None

# ----------------------------
#   MISSION DATA (CONTRACT)
# ----------------------------

class MissionData(BaseModel):
    version: int = 1
    intent: Intent
    environment: Environment
    resources: Optional[Resources] = None
    constraints: Optional[Constraints] = None
    decision_policy: Optional[DecisionPolicy] = None
    adaptation: Optional[Adaptation] = None
    telemetry: Optional[Telemetry] = None

# ----------------------------
#   MISSION MODELS
# ----------------------------

class MissionBase(BaseModel):
    name: str
    type: str
    priority: str = "medium"

    robot_id: Optional[str] = None

    scheduled_for: datetime
    estimated_duration: int

    description: Optional[str] = None

    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    # Accepts dict, MissionData, JSON string
    mission_data: Optional[Union[MissionData, Dict[str, Any], str]] = None

    @field_validator("mission_data")
    @classmethod
    def parse_mission_data(cls, v):
        if v is None:
            return None
        if isinstance(v, MissionData):
            return v
        if isinstance(v, dict):
            return v
        if isinstance(v, str):
            txt = v.strip()
            if not txt:
                return None
            try:
                import json
                return json.loads(txt)
            except Exception:
                return {"summary": txt}
        raise TypeError("mission_data must be MissionData, dict, or JSON string")

class MissionCreate(MissionBase):
    pass

class MissionUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    robot_id: Optional[str] = None

    scheduled_for: Optional[datetime] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    estimated_duration: Optional[int] = None
    actual_duration: Optional[int] = None

    description: Optional[str] = None
    region_id: Optional[str] = None
    town_id: Optional[str] = None
    district_id: Optional[str] = None

    mission_data: Optional[Union[MissionData, Dict[str, Any], str]] = None

class Mission(MissionBase):
    id: str
    status: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    actual_duration: Optional[int] = None
    created_at: datetime
    updated_at: datetime
class Alert(BaseModel):
    """Modèle Alert pour API"""
    id: str
    type: AlertType
    severity: AlertSeverity
    title: str
    message: str
    location: Dict[str, float]  # {"lat": 12.65, "lon": -8.0}
    location_structured: Optional[Dict[str, Any]] = None
    status: str = "active"
    is_resolved: bool = False
    detected_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    robot_id: Optional[str] = None
    mission_id: Optional[str] = None
    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    resolved_by: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    confidence: float = 1.0
    source: str = "system"
    evidence: Optional[List[Dict[str, Any]]] = None
    tags: Optional[List[str]] = Field(default_factory=list)

    # --- AJOUT UNDP : INCLUSION DE GENRE & VULNÉRABILITÉ ---
    is_gender_sensitive: bool = False # True si l'alerte impacte la sécurité/sanité des femmes
    vulnerability_tags: List[str] = Field(default_factory=list) 
    # Exemples de tags : ["women_safety", "market_sanitation", "poor_lighting", "flood_risk"]
    class Config:
        from_attributes = True

class AlertCreate(BaseModel):
    """Pour la création d'alerte"""
    type: AlertType
    severity: AlertSeverity = AlertSeverity.MEDIUM
    title: str
    message: str
    location: Dict[str, float]
    location_structured: Optional[Dict[str, Any]] = None
    robot_id: Optional[str] = None
    mission_id: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    confidence: Optional[float] = 1.0
    tags: Optional[List[str]] = None

# ==================== MODÈLES ENRICHIS POUR V2 ====================

class RobotEnriched(Robot):
    """Extension du modèle Robot pour les routes /v2/"""
    operational_metrics: Optional[Dict[str, Any]] = None
    maintenance_schedule: Optional[Dict[str, Any]] = None
    telemetry_data: Optional[Dict[str, Any]] = None

class MissionEnriched(Mission):
    """Extension du modèle Mission pour les routes /v2/"""
    route: Optional[Dict[str, Any]] = None  # GeoJSON format
    efficiency_score: Optional[float] = None
    waste_collected: Optional[float] = None
    water_used: Optional[float] = None
    distance_traveled: Optional[float] = None

class AlertEnriched(Alert):
    """Extension du modèle Alert pour les routes /v2/"""
    related_alerts: Optional[List[str]] = None
    recommended_actions: Optional[List[str]] = None
    historical_context: Optional[Dict[str, Any]] = None

# ==================== MODÈLES DE CRÉATION ENRICHIS ====================

class RobotCreateEnriched(RobotCreate):
    """Pour création de robot via routes /v2/"""
    capabilities: Optional[List[str]] = None
    initial_position: Optional[Dict[str, float]] = None
    operational_mode: Optional[str] = "autonomous"

class MissionCreateEnriched(MissionCreate):
    """Pour création de mission via routes /v2/"""
    optimization_parameters: Optional[Dict[str, Any]] = None
    constraints: Optional[List[Dict[str, Any]]] = None
    emergency_protocols: Optional[List[str]] = None

class AlertCreateEnriched(AlertCreate):
    """Pour création d'alerte via routes /v2/"""
    camera_feed: Optional[str] = None
    sensor_readings: Optional[Dict[str, Any]] = None
    environmental_data: Optional[Dict[str, Any]] = None

# ==================== RÉPONSES API ====================

class ApiResponse(BaseModel):
    """Réponse API standardisée pour routes /v2/"""
    success: bool = True
    data: Optional[Any] = None
    message: Optional[str] = None
    error: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
         from_attributes = True

# ==================== COMMANDES ENRICHIES ====================

class RobotCommandEnriched(BaseModel):
    """Commande robot enrichie pour routes /v2/"""
    id: Optional[str] = None
    robot_id: Optional[str] = None
    action: str
    parameters: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime] = None
    created_by: str = "dashboard"
    status: str = "pending"
    
    class Config:
         from_attributes = True
         # ==================== LOCATIONS (Regions / Towns / Districts) ====================

class District(BaseModel):
    id: str
    name: str

    class Config:
        from_attributes = True


class Town(BaseModel):
    id: str
    name: str
    districts: List[District] = Field(default_factory=list)

    class Config:
        from_attributes = True


class Region(BaseModel):
    id: str
    name: str
    towns: List[Town] = Field(default_factory=list)

    class Config:
        from_attributes = True


class RegionCreate(BaseModel):
    name: str


class TownCreate(BaseModel):
    name: str
    region_id: str  # rattachement


class DistrictCreate(BaseModel):
    name: str
    town_id: str    # rattachement


class LocationNode(BaseModel):
    """Réponse générique pour GET /Locations/getLocation/{id}"""
    id: str
    name: str
    type: str  # "region" | "town" | "district"
    parent_id: Optional[str] = None

# ==================== USERS / ROLES / PERMISSIONS ====================

class PermissionResponse(BaseModel):
    id: UUID
    name: str
    order: Optional[int] = None
    description: Optional[str] = None

    
    model_config = {"from_attributes": True}



class RoleResponse(BaseModel):
    id: UUID
    name: str
    # permissions: List[PermissionResponse] = []

    
    model_config = {"from_attributes": True}



class UserResponse(BaseModel):
    id: UUID
    first_name: str
    last_name: str
    email: str
    phone_number1: Optional[str] = None
    phone_number2: Optional[str] = None
    address: Optional[str] = None
    roles: List[RoleResponse] = []

    model_config = {"from_attributes": True}

    # ==================== AUTH / LOGIN ====================




class SigninRequest(BaseModel):
    email: EmailStr
    password: str


class SigninResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ChangePasswordByCodeRequest(BaseModel):
    email: EmailStr
    code: str
    newPassword: str

class AuthMeResponse(BaseModel):
    user: UserResponse
    permissions: List[str]

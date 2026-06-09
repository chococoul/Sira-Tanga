import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Float, Integer, DateTime,
    Boolean, ForeignKey
)
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.orm import relationship

from .sql_database import Base


def generate_uuid():
    return str(uuid.uuid4())


# ============================================================
# ✅ REGIONS
# ============================================================
class RegionORM(Base):
    __tablename__ = "Regions"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    name = Column(String(200), nullable=False)
    lat = Column(Float, nullable=True)
    lon = Column(Float, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    towns = relationship("TownORM", back_populates="region", cascade="all, delete-orphan")
    alerts = relationship("AlertORM", back_populates="region")  # ✅ Add this


# ============================================================
# ✅ TOWNS
# ============================================================
class TownORM(Base):
    __tablename__ = "Towns"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    name = Column(String(200), nullable=False)

    region_id = Column(
        UNIQUEIDENTIFIER,
        ForeignKey("Regions.id", ondelete="CASCADE"),
        nullable=False
    )

    lat = Column(Float, nullable=True)
    lon = Column(Float, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    region = relationship("RegionORM", back_populates="towns")
    districts = relationship("DistrictORM", back_populates="town", cascade="all, delete-orphan")
    alerts = relationship("AlertORM", back_populates="town")  # ✅ Add this


# ============================================================
# ✅ DISTRICTS
# ============================================================
class DistrictORM(Base):
    __tablename__ = "Districts"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    name = Column(String(200), nullable=False)

    town_id = Column(
        UNIQUEIDENTIFIER,
        ForeignKey("Towns.id", ondelete="CASCADE"),
        nullable=False
    )

    lat = Column(Float, nullable=True)
    lon = Column(Float, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    town = relationship("TownORM", back_populates="districts")
    alerts = relationship("AlertORM", back_populates="district")  # ✅ Add this


# ============================================================
# ✅ ROBOTS
# ============================================================
class RobotORM(Base):
    __tablename__ = "Robots"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)

    name = Column(String(200), nullable=False)
    model = Column(String(200))

    battery_level = Column(Float)
    status = Column(String(50))

    latitude = Column(Float)
    longitude = Column(Float)

    systems = Column(String)
    total_distance = Column(Float)
    total_missions = Column(Integer)
    uptime_hours = Column(Float)
    last_maintenance = Column(DateTime, nullable=True)
    last_mission_at = Column(DateTime, nullable=True)

    capabilities = Column(String)
    tags = Column(String)
    extra_data = Column(String)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    missions = relationship("MissionORM", back_populates="robot")
    alerts = relationship("AlertORM", back_populates="robot") 


# ============================================================
# ✅ MISSIONS
# ============================================================
class MissionORM(Base):
    __tablename__ = "Missions"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)

    name = Column(String(255))
    mission_type = Column(String(50))
    priority = Column(String(50))
    status = Column(String(50))
    mission_template = Column(String, nullable=True)  # ← ADD THIS FIELD
    description = Column(String, nullable=True)  
    robot_id = Column(
        UNIQUEIDENTIFIER,
        ForeignKey("Robots.id"),
        nullable=True
    )

    scheduled_for = Column(DateTime)
    estimated_duration = Column(Integer)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    actual_duration = Column(Integer, nullable=True)

    route_coordinates = Column(String)

    region_id = Column(UNIQUEIDENTIFIER, ForeignKey("Regions.id"))
    town_id = Column(UNIQUEIDENTIFIER, ForeignKey("Towns.id"))
    district_id = Column(UNIQUEIDENTIFIER, ForeignKey("Districts.id"))

    mission_data = Column(String)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    robot = relationship("RobotORM", back_populates="missions")
    alerts = relationship("AlertORM", back_populates="mission")


# ============================================================
# ✅ ALERTS
# ============================================================
# ============================================================
# ✅ ALERTS (UPDATED to match Mission structure)
# ============================================================
# ✅ ALERTS (UPDATED to match Mission structure)
# ============================================================
# src/database/orm_models.py

class AlertORM(Base):
    __tablename__ = "Alerts"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)

    title = Column(String(255))
    message = Column(String)
    alert_type = Column(String(50))
    severity = Column(String(50))

    location = Column(String)
    zone = Column(String(255))
    address = Column(String(255))

    status = Column(String(50))
    is_resolved = Column(Boolean, default=False)
    resolved_at = Column(DateTime, nullable=True)

    robot_id = Column(UNIQUEIDENTIFIER, ForeignKey("Robots.id"), nullable=True)
    mission_id = Column(UNIQUEIDENTIFIER, ForeignKey("Missions.id"), nullable=True)
    
    # Location hierarchy (same as missions)
    region_id = Column(UNIQUEIDENTIFIER, ForeignKey("Regions.id"), nullable=True)
    town_id = Column(UNIQUEIDENTIFIER, ForeignKey("Towns.id"), nullable=True)
    district_id = Column(UNIQUEIDENTIFIER, ForeignKey("Districts.id"), nullable=True)

    detected_by = Column(String(255))
    acknowledged_by = Column(String(255), nullable=True)
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_by = Column(String(255), nullable=True)

    details = Column(String)
    confidence = Column(Float, default=0.0)
    evidence = Column(String)
    tags = Column(String)
    mission_template = Column(String, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = Column(Boolean, default=True)

    # Relationships
    robot = relationship("RobotORM", back_populates="alerts", lazy="raise")
    mission = relationship("MissionORM", back_populates="alerts", lazy="raise")
    region = relationship("RegionORM", back_populates="alerts", lazy="raise")
    town = relationship("TownORM", back_populates="alerts", lazy="raise")
    district = relationship("DistrictORM", back_populates="alerts", lazy="raise")

# ============================================================
# ✅ CITIZEN REPORTS (UNDP - Bridging the Civic Divide)
# ============================================================
class CitizenReportORM(Base):
    """
    UNDP Principle: Bridging the Civic Divide
    Signalements citoyens reçus via SMS/USSD/WhatsApp
    """
    __tablename__ = "CitizenReports"  # PascalCase comme les autres
    
    id = Column(UNIQUEIDENTIFIER, primary_key=True, default=generate_uuid)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Canal de communication
    channel = Column(String(20), nullable=False)  # 'sms', 'ussd', 'whatsapp'
    reporter_phone_hash = Column(String(64), nullable=False)  # SHA-256 hash
    raw_message = Column(String, nullable=False)  # String au lieu de Text
    language = Column(String(2), default='fr')  # 'fr' ou 'bm'
    
    # Résultats du parsing NLP
    parsed_intent = Column(String(50), nullable=True)  # 'waste', 'flood', 'security', 'infrastructure'
    parsed_location_text = Column(String(255), nullable=True)
    parsed_coordinates_lat = Column(Float, nullable=True)
    parsed_coordinates_lon = Column(Float, nullable=True)
    
    # Localisation administrative (FK vers vos tables existantes)
    # ⚠️ IMPORTANT: Noms de tables en PascalCase comme les autres
    region_id = Column(UNIQUEIDENTIFIER, ForeignKey("Regions.id"), nullable=True)
    town_id = Column(UNIQUEIDENTIFIER, ForeignKey("Towns.id"), nullable=True)
    district_id = Column(UNIQUEIDENTIFIER, ForeignKey("Districts.id"), nullable=True)
    
    # Statut de traitement
    status = Column(String(20), default='pending')  # 'pending', 'converted', 'dismissed'
    converted_alert_id = Column(UNIQUEIDENTIFIER, nullable=True)  # Lien vers AlertORM
    
    # Métadonnées
    confidence_score = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    
    # Relations (optionnel)
    region = relationship("RegionORM", lazy="raise")
    town = relationship("TownORM", lazy="raise")
    district = relationship("DistrictORM", lazy="raise")
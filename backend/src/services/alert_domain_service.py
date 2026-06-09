# src/services/alert_domain_service.py

from datetime import datetime
from typing import Dict, Optional, Any
import hashlib

from src.database.orm_models import RobotORM, MissionORM, DistrictORM, TownORM, RegionORM


class AlertDomainService:
    """✅ Senior-level domain service for all alert business logic."""

    # ---------------------------------------------------------------
    # ✅ 1. VALIDATION
    # ---------------------------------------------------------------
    def validate(self, alert_data: Dict[str, Any]):
        """Validate incoming alert data from robot or user."""

        if not alert_data.get("title"):
            raise ValueError("Alert title is required")

        if not alert_data.get("message"):
            raise ValueError("Alert message is required")

        severity = alert_data.get("severity")
        if severity not in ["critical", "high", "medium", "low", "info"]:
            raise ValueError("Invalid severity level")

        # If location exists, it must contain lat/lon
        if "location" in alert_data:
            loc = alert_data["location"]
            if not isinstance(loc, dict) or "lat" not in loc or "lon" not in loc:
                raise ValueError("Invalid location format: must contain lat & lon")


    # ---------------------------------------------------------------
    # ✅ 2. ENRICHMENT (robot → mission → geodata)
    # ---------------------------------------------------------------
    async def enrich(self, db, alert_data: Dict[str, Any]) -> Dict[str, Any]:
        """Automatically enrich alert with robot, mission and geo context."""

        robot_id = alert_data.get("robot_id")
        latitude = None
        longitude = None

        # -----------------------------
        # ✅ ENRICH FROM ROBOT CONTEXT
        # -----------------------------
        if robot_id:
            robot = await db.get(RobotORM, robot_id)
            if robot:
                alert_data["robot_status"] = robot.status
                alert_data["battery_level"] = robot.battery_level
                alert_data["robot_name"] = robot.name
                latitude = robot.latitude
                longitude = robot.longitude

        # -----------------------------
        # ✅ ENRICH LOCATION
        # -----------------------------
        if "location" in alert_data:
            loc = alert_data["location"]
            if loc and isinstance(loc, dict):
                latitude = loc.get("lat") or latitude
                longitude = loc.get("lon") or longitude

        # -----------------------------
        # ✅ LINK TO ACTIVE MISSION
        # -----------------------------
        mission = None
        if robot_id:
            mission_q = await db.execute(
                MissionORM.__table__.select()
                .where(
                    MissionORM.robot_id == robot_id,
                    MissionORM.status.in_(["in_progress", "pending"])
                )
                .order_by(MissionORM.scheduled_for.desc())
            )
            mission = mission_q.first()

        if mission:
            alert_data.setdefault("mission_id", mission.id)
            alert_data.setdefault("district_id", mission.district_id)
            alert_data.setdefault("town_id", mission.town_id)
            alert_data.setdefault("region_id", mission.region_id)

        # -----------------------------
        # ✅ GEO RESOLUTION (ﬁnd district/town/region from lat/lon)
        # -----------------------------
        if latitude and longitude:
            district = await self._resolve_district(db, latitude, longitude)
            if district:
                alert_data["district_id"] = district.id
                alert_data["town_id"] = district.town_id
                alert_data["region_id"] = district.town.region_id

        alert_data["enriched_at"] = datetime.utcnow().isoformat()
        return alert_data


    # ---------------------------------------------------------------
    # ✅ 3. Resolve district based on robot/alert coordinates
    # ---------------------------------------------------------------
    async def _resolve_district(self, db, lat, lon) -> Optional"""Resolve the nearest district to given coordinates."""
        if not lat or not lon:
            return None

        districts = await db.execute(DistrictORM.__table__.select())
        districts = districts.fetchall()

        best = None
        best_distance = 9999

        for d in districts:
            if not d.lat or not d.lon:
                continue
            dist = abs(d.lat - lat) + abs(d.lon - lon)
            if dist < best_distance:
                best = d
                best_distance = dist

        return best


    # ---------------------------------------------------------------
    # ✅ 4. SEVERITY RULES (domain-level only)
    # ---------------------------------------------------------------
    def apply_severity_rules(self, alert_data):
        """Mark internal flags based on severity."""
        sev = alert_data.get("severity")

        if sev == "critical":
            alert_data["requires_immediate_attention"] = True
            alert_data["stop_robot"] = True

        elif sev == "high":
            alert_data["requires_immediate_attention"] = True
            alert_data["stop_robot"] = False

        elif sev == "medium":
            alert_data["requires_immediate_attention"] = False
            alert_data["stop_robot"] = False

        elif sev in ["low", "info"]:
            alert_data["requires_immediate_attention"] = False
            alert_data["stop_robot"] = False

        return alert_data


    # ---------------------------------------------------------------
    # ✅ 5. DUPLICATE DETECTION (hash-based)
    # ---------------------------------------------------------------
    def compute_alert_hash(self, alert_data: Dict[str, Any]) -> str:
        """Compute hash for duplicate detection."""
        base = f"{alert_data.get('title')}|{alert_data.get('message')}|{alert_data.get('robot_id')}"

        if "location" in alert_data:
            loc = alert_data["location"]
            base += f"|{loc.get('lat')}|{loc.get('lon')}"

        return hashlib.sha1(base.encode("utf-8")).hexdigest()
import json
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.orm_models import AlertORM, DistrictORM, MissionORM  


class AlertsRepositorySQL:

    async def get_all(self, db: AsyncSession):
        result = await db.execute(select(AlertORM))
        return result.scalars().all()

    async def get(self, db: AsyncSession, alert_id: str):
        return await db.get(AlertORM, alert_id)

    async def create(self, db: AsyncSession, data: dict):
        json_fields = ["location", "details", "evidence", "tags", "mission_template"]

        # Convert JSON fields to strings if needed
        for field in json_fields:
            if field in data:
                data[field] = json.dumps(data[field])

        # -----------------------------------------
        # ✅ Auto-attach current mission if robot_id exists
        # -----------------------------------------
        robot_id = data.get("robot_id")
        if robot_id:
            result = await db.execute(
                select(MissionORM)
                .where(
                    MissionORM.robot_id == robot_id,
                    MissionORM.status.in_(["in_progress", "pending"])
                )
                .order_by(MissionORM.scheduled_for.desc())
            )
            current_mission = result.scalars().first()

            if current_mission:
                data["mission_id"] = current_mission.id
                data["district_id"] = current_mission.district_id
                data["town_id"] = current_mission.town_id
                data["region_id"] = current_mission.region_id

        # -----------------------------------------
        # ✅ Create the alert
        # -----------------------------------------
        alert = AlertORM(**data)
        db.add(alert)
        await db.commit()
        await db.refresh(alert)
        return alert

    async def update(self, db: AsyncSession, alert: AlertORM, data: dict):
        # ✅ 1) Champs JSON à gérer
        json_fields = ["location", "details", "evidence", "tags", "mission_template"]

        # ✅ 2) Reconstruction correcte du champ 'location' si lat/lon sont envoyés
        if "location_lat" in data and "location_lon" in data:
            try:
                lat = float(data.get("location_lat"))
                lon = float(data.get("location_lon"))

                data["location"] = json.dumps({"lat": lat, "lon": lon})
            except:
                pass

            # nettoyer les champs temporaires
            data.pop("location_lat", None)
            data.pop("location_lon", None)

        # ✅ 3) Convert JSON fields to string
        for field in json_fields:
            if field in data and isinstance(data[field], (dict, list)):
                data[field] = json.dumps(data[field])

        # ✅ 4) Apply update only on valid columns
        for key, value in data.items():
            if hasattr(alert, key):
                setattr(alert, key, value)

        await db.commit()
        await db.refresh(alert)
        return alert

    async def delete(self, db: AsyncSession, alert_id: str):
        alert = await self.get(db, alert_id)
        if not alert:
            return False
        await db.delete(alert)
        await db.commit()
        return True


    # src/database/repositories/alerts_repo_sql.py

    async def get_geojson(self, db: AsyncSession):
        """Get all alerts as GeoJSON - SAME PATTERN AS MISSIONS"""
        alerts = await self.get_all(db)
        features = []

        for a in alerts:
            # récupérer le district (same as missions)
            if a.district_id is None:
                continue

            district = await db.get(DistrictORM, a.district_id)
            if not district or district.lat is None or district.lon is None:
                continue

            features.append({
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [district.lon, district.lat],
                },
                "properties": {
                    "id": a.id,
                    "title": a.title,
                    "message": a.message,
                    "type": a.alert_type,
                    "severity": a.severity,
                    "status": a.status or "active",
                    "is_resolved": a.is_resolved or False,
                    "robot_id": a.robot_id,
                    "mission_id": a.mission_id,
                    "district_id": a.district_id,
                    "district_name": district.name,
                    "detected_at": a.created_at.isoformat() if a.created_at else None,
                }
            })

        return {
            "type": "FeatureCollection",
            "features": features
        }
alerts_repo = AlertsRepositorySQL()
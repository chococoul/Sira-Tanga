import json
from typing import Optional, List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from src.database.orm_models import MissionORM, DistrictORM, RobotORM

def _normalize_mission_json(mission: MissionORM):
    """Convert dict to JSON string BEFORE SQLAlchemy tracks changes"""
    if mission.mission_data and isinstance(mission.mission_data, dict):
        mission.mission_data = json.dumps(mission.mission_data)

    if mission.route_coordinates and (isinstance(mission.route_coordinates, dict) or isinstance(mission.route_coordinates, list)):
        mission.route_coordinates = json.dumps(mission.route_coordinates)
    return mission

class MissionsRepositorySQL:

    async def get_all(self, db: AsyncSession) -> List[MissionORM]:
        stmt = select(MissionORM)
        result = await db.execute(stmt)
        return result.scalars().all()

    async def get(self, db: AsyncSession, mission_id: str) -> Optional[MissionORM]:
        """Lightweight fetch - no relationships loaded"""
        stmt = select(MissionORM).where(MissionORM.id == mission_id)
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_with_robot(self, db: AsyncSession, mission_id: str) -> Optional[MissionORM]:
        """Fetch mission with robot relationship for display/export"""
        stmt = (
            select(MissionORM)
            .where(MissionORM.id == mission_id)
            .options(selectinload(MissionORM.robot))
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()
    
    async def get_all_for_display(self, db: AsyncSession) -> List[MissionORM]:
        """For listing missions with robot info"""
        stmt = select(MissionORM).options(selectinload(MissionORM.robot))
        result = await db.execute(stmt)
        return result.scalars().all()

    async def create(self, db: AsyncSession, data: dict):
        # Normalize BEFORE creating the ORM object
        if "route_coordinates" in data and data["route_coordinates"]:
            data["route_coordinates"] = json.dumps(data["route_coordinates"])
        if "mission_data" in data and data["mission_data"]:
            data["mission_data"] = json.dumps(data["mission_data"])

        mission = MissionORM(**data)
        db.add(mission)
        await db.commit()
        await db.refresh(mission)
        
        # Deserialize back to dict for API response (optional)
        if mission.mission_data and isinstance(mission.mission_data, str):
            try:
                mission.mission_data = json.loads(mission.mission_data)
            except:
                pass
                
        return mission

    async def update(self, db: AsyncSession, mission: MissionORM, data: dict):
        # First, update the attributes
        for key, value in data.items():
            if value is not None and hasattr(mission, key):
                setattr(mission, key, value)
        
        # CRITICAL: Normalize BEFORE commit
        _normalize_mission_json(mission)
        
        await db.commit()
        await db.refresh(mission)
        
        # Deserialize back to dict for API response
        if mission.mission_data and isinstance(mission.mission_data, str):
            try:
                mission.mission_data = json.loads(mission.mission_data)
            except:
                pass
                
        return mission

    async def delete(self, db: AsyncSession, mission_id: str):
        mission = await self.get(db, mission_id)
        if not mission:
            return False
        await db.delete(mission)
        await db.commit()
        return True

    async def save(self, db: AsyncSession, mission: MissionORM):
        # CRITICAL: Normalize BEFORE adding to session and commit
        _normalize_mission_json(mission)
        
        db.add(mission)
        await db.commit()
        await db.refresh(mission)
        
        # Deserialize back to dict for API response
        if mission.mission_data and isinstance(mission.mission_data, str):
            try:
                mission.mission_data = json.loads(mission.mission_data)
            except:
                pass
                
        return mission
    
    async def get_geojson(self, db: AsyncSession):
        missions = await self.get_all(db)

        features = []

        for m in missions:
            # récupérer le district
            if m.district_id is None:
                continue

            district = await db.get(DistrictORM, m.district_id)
            if not district or district.lat is None or district.lon is None:
                continue

            features.append({
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [district.lon, district.lat],
                },
                "properties": {
                    "id": m.id,
                    "name": m.name,
                    "mission_type": m.mission_type,
                    "priority": m.priority,
                    "status": m.status,
                    "scheduled_for": m.scheduled_for.isoformat() if m.scheduled_for else None,
                    "robot_id": m.robot_id,
                    "district_id": m.district_id,
                    "district_name": district.name,
                    "has_area": False,
                    "has_path": bool(m.route_coordinates),
                }
            })

        return {
            "type": "FeatureCollection",
            "features": features
        }

missions_repo = MissionsRepositorySQL()
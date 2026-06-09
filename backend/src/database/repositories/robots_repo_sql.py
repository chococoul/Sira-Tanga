import json
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.orm_models import RobotORM


class RobotsRepositorySQL:

    async def get_all(self, db: AsyncSession):
        result = await db.execute(select(RobotORM))
        return result.scalars().all()

    # ✅ GET BY ID (avec relations + fix indentation)
    async def get(self, db: AsyncSession, robot_id: str):
        result = await db.execute(
            select(RobotORM)
            .options(
                joinedload(RobotORM.missions),
                joinedload(RobotORM.alerts)
            )
            .where(RobotORM.id == robot_id)
        )

        robot = result.unique().scalar_one_or_none()

        # ✅ FIX: indentation correcte
        if not robot:
            return None

        # ✅ Convertir JSON string → Python
        def safe_json(value):
            try:
                return json.loads(value) if isinstance(value, str) else value
            except:
                return value

        # ✅ Fix JSON fields
        robot.capabilities = safe_json(robot.capabilities)
        robot.tags = safe_json(robot.tags)
        robot.systems = safe_json(robot.systems)
        robot.extra_data = safe_json(robot.extra_data)

        # ✅ Décoder missions
        for m in robot.missions:
            m.mission_template = safe_json(m.mission_template)
            m.mission_data = safe_json(m.mission_data)

        # ✅ Décoder alertes
        for a in robot.alerts:
            a.mission_template = safe_json(a.mission_template)
            a.tags = safe_json(a.tags)

        return robot

    # ✅ CREATE
    async def create(self, db: AsyncSession, data: dict):
        # Convert JSON dicts/lists to string
        if "systems" in data:
            data["systems"] = json.dumps(data["systems"])
        if "capabilities" in data:
            data["capabilities"] = json.dumps(data["capabilities"])
        if "tags" in data:
            data["tags"] = json.dumps(data["tags"])
        if "metadata" in data:
            data["metadata"] = json.dumps(data["metadata"])

        robot = RobotORM(**data)
        db.add(robot)
        await db.commit()
        await db.refresh(robot)
        return robot

    # ✅ UPDATE
    async def update(self, db: AsyncSession, robot_id: str, data: dict):
        robot = await self.get(db, robot_id)
        if not robot:
            return None

        for key, value in data.items():
            if value is not None and hasattr(robot, key):
                setattr(robot, key, value)

        await db.commit()
        await db.refresh(robot)
        return robot

    # ✅ DELETE
    async def delete(self, db: AsyncSession, robot_id: str):
        robot = await self.get(db, robot_id)
        if not robot:
            return False

        await db.delete(robot)
        await db.commit()
        return True

    # ✅ SAVE
    async def save(self, db: AsyncSession, robot: RobotORM):
        await db.commit()
        await db.refresh(robot)
        return robot

    # ✅ GET GEOJSON
    async def get_geojson(self, db: AsyncSession):
        robots = await self.get_all(db)

        features = []
        for r in robots:
            if r.longitude is None or r.latitude is None:
                continue

            features.append({
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [r.longitude, r.latitude]
                },
                "properties": {
                    "id": r.id,
                    "name": r.name,
                    "model": r.model,
                    "status": r.status,
                    "battery_level": r.battery_level,
                    "robot_id": r.id,
                }
            })

        return {
            "type": "FeatureCollection",
            "features": features
        }


# ✅ instance exportée
robots_repo = RobotsRepositorySQL()
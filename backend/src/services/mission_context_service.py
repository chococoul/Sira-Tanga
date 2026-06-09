class MissionContextService:
    async def get_current_mission(self, db, robot_id):
        mission = await db.execute(
            select(MissionORM)
            .where(MissionORM.robot_id == robot_id,
                   MissionORM.status.in_(["pending","in_progress"]))
            .order_by(MissionORM.scheduled_for.desc())
        )
        m = mission.scalars().first()
        if not m:
            return {}
        return {
            "mission_id": m.id,
            "district_id": m.district_id,
            "town_id": m.town_id,
            "region_id": m.region_id,
        }

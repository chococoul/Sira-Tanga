from datetime import datetime

from src.database.repositories.missions_repo_sql import missions_repo
from src.database.repositories.robots_repo_sql import robots_repo


class MissionEngine:

    async def assign_robot(self, db, mission):
        robots = await robots_repo.get_all(db)

        # ✅ robot disponible seulement
        available = [r for r in robots if r.status in ("idle", "charging")]

        if not available:
            return None

        robot = available[0]

        # ✅ mise à jour cohérente
        mission.robot_id = robot.id
        mission.status = mission.status or "pending"
        robot.status = "on_mission"        # ✅ IMPORTANT

        await robots_repo.save(db, robot)
        await missions_repo.update(db, mission, {
            "robot_id": robot.id,
            "status": mission.status
        })

        return robot

    async def start_mission(self, db, mission):
        """Start a mission - explicitly handles robot status"""
        mission.status = "in_progress"
        mission.started_at = datetime.utcnow()

        if isinstance(mission.mission_data, dict):
            mission.mission_data = json.dumps(mission.mission_data)

        # Explicitly handle robot if assigned
        if mission.robot_id:
            robot = await robots_repo.get(db, mission.robot_id)
            robot.last_mission_at = datetime.utcnow()
            robot.total_missions = (robot.total_missions or 0) + 1
            if robot and robot.status != "on_mission":
                robot.status = "on_mission"
                await robots_repo.save(db, robot)
            elif not robot:
                # Log warning: mission has robot_id but robot doesn't exist
                print(f"Warning: Mission {mission.id} has invalid robot_id {mission.robot_id}")
        await db.commit()
        await missions_repo.save(db, mission)
        return mission

    async def complete_mission(self, db, mission):
        """Complete a mission - explicitly handles robot status"""
        mission.status = "completed"
        mission.completed_at = datetime.utcnow()

        # ✅ FIX: Use robot_id instead of mission.robot
        if mission.robot_id:
            robot = await robots_repo.get(db, mission.robot_id)
            if robot:
                robot.status = "idle"
                await robots_repo.save(db, robot)
            elif not robot:
                # Log warning: mission has robot_id but robot doesn't exist
                print(f"Warning: Mission {mission.id} has invalid robot_id {mission.robot_id}")

        await missions_repo.save(db, mission)
        return mission

    async def cancel_mission(self, db, mission):
        """Cancel a mission - explicitly handles robot status"""
        mission.status = "cancelled"

        # ✅ FIX: Use robot_id instead of mission.robot
        if mission.robot_id:
            robot = await robots_repo.get(db, mission.robot_id)
            if robot:
                robot.status = "idle"
                await robots_repo.save(db, robot)
            elif not robot:
                # Log warning: mission has robot_id but robot doesn't exist
                print(f"Warning: Mission {mission.id} has invalid robot_id {mission.robot_id}")

        await missions_repo.save(db, mission)
        return mission


mission_engine = MissionEngine()
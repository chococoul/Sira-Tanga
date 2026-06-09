from datetime import datetime
from typing import Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from src.database.repositories.robots_repo_sql import robots_repo


class RobotService:
    async def get_all_robots(self, db):
        return await robots_repo.get_all(db)

    async def get_robot_by_id(self, robot_id: str, db):
        return await robots_repo.get(db, robot_id)

    async def create_robot(self, data: Dict[str, Any], db):
        return await robots_repo.create(db, data)

    async def update_robot(self, robot_id: str, data: Dict[str, Any], db):
        return await robots_repo.update(db, robot_id, data)

    async def delete_robot(self, robot_id: str, db):
        return await robots_repo.delete(db, robot_id)

    async def execute_robot_command(self, robot_id: str, command: Dict[str, Any], db):
        robot = await robots_repo.get(db, robot_id)
        if not robot:
            return {"success": False, "error": "Robot not found"}

        action = command.get("action")

        if action == "start_mission":
            robot.status = "on_mission"
        elif action == "stop_mission":
            robot.status = "idle"
        elif action == "charge":
            robot.status = "charging"
            robot.battery_level = min(100, robot.battery_level + 20)
        else:
            return {"success": False, "error": f"Unknown command: {action}"}

        robot.updated_at = datetime.utcnow()

        await robots_repo.save(db, robot)

        return {
            "success": True,
            "robot": robot,
            "timestamp": datetime.utcnow().isoformat()
        }

    async def get_robots_geojson(self, db: AsyncSession):
        return await robots_repo.get_geojson(db)
# ✅ instance globale
robot_service = RobotService()
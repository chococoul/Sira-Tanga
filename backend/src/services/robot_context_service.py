class RobotContextService:
    async def get_robot_context(self, db, robot_id):
        robot = await db.get(RobotORM, robot_id)
        return {
            "robot_name": robot.name,
            "battery_level": robot.battery_level,
            "robot_status": robot.status,
            "robot_lat": robot.latitude,
            "robot_lon": robot.longitude,
        }
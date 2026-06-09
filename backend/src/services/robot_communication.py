# src/services/robot_communication.py
class RobotCommunicationService:
    """Handles bidirectional communication with robots"""
    
    async def send_alert_acknowledgment(self, robot_id: str, alert_id: str):
        """Send acknowledgment back to robot"""
        await self._send_to_robot(robot_id, {
            'type': 'alert_ack',
            'alert_id': alert_id,
            'status': 'received',
            'timestamp': datetime.utcnow().isoformat()
        })
    
    async def emergency_stop_robot(self, robot_id: str):
        """Send emergency stop command to robot"""
        await self._send_to_robot(robot_id, {
            'type': 'emergency_stop',
            'reason': 'critical_alert',
            'timestamp': datetime.utcnow().isoformat()
        })
# src/services/alert_processor.py
from enum import Enum
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
import asyncio

class AlertSeverity(Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INFO = "info"

class AlertProcessor:
    """Centralized alert processing with business rules"""
    
    # Severity-based response rules
    SEVERITY_RULES = {
        AlertSeverity.CRITICAL: {
            'notify_immediately': True,
            'stop_robot': True,
            'escalate_to': ['admin', 'supervisor'],
            'auto_resolve_timeout': None,  # Must be manually resolved
            'retry_interval': 60,  # seconds
        },
        AlertSeverity.HIGH: {
            'notify_immediately': True,
            'stop_robot': False,
            'escalate_to': ['supervisor'],
            'auto_resolve_timeout': 3600,  # 1 hour
            'retry_interval': 300,
        },
        AlertSeverity.MEDIUM: {
            'notify_immediately': False,
            'stop_robot': False,
            'escalate_to': ['dispatcher'],
            'auto_resolve_timeout': 86400,  # 24 hours
            'retry_interval': 3600,
        },
        AlertSeverity.LOW: {
            'notify_immediately': False,
            'stop_robot': False,
            'escalate_to': [],
            'auto_resolve_timeout': 604800,  # 7 days
            'retry_interval': None,
        }
    }
    
    async def process_robot_alert(
        self, 
        db: AsyncSession, 
        robot_id: str, 
        alert_data: Dict[str, Any]
    ) -> AlertORM:
        """Main entry point for robot alerts"""
        
        # 1. Validate and enrich
        enriched_alert = await self._enrich_alert_data(db, robot_id, alert_data)
        
        # 2. Check for duplicate alerts (within time window)
        if await self._is_duplicate_alert(db, robot_id, enriched_alert):
            return await self._update_existing_alert(db, robot_id, enriched_alert)
        
        # 3. Create alert record
        alert = await self._create_alert(db, enriched_alert)
        
        # 4. Execute async actions (non-blocking)
        asyncio.create_task(self._execute_alert_workflow(db, alert))
        
        return alert
    
    async def _enrich_alert_data(self, db, robot_id, alert_data):
        """Add contextual information"""
        robot = await db.get(RobotORM, robot_id)
        
        # Get current mission
        current_mission = await self._get_active_mission(db, robot_id)
        
        # Determine location (district from robot coordinates)
        district = await self._find_district_by_coordinates(
            db, robot.latitude, robot.longitude
        )
        
        return {
            **alert_data,
            'robot_name': robot.name,
            'robot_status': robot.status,
            'battery_level': robot.battery_level,
            'current_mission_id': current_mission.id if current_mission else None,
            'district_id': district.id if district else None,
            'enriched_at': datetime.utcnow()
        }
    
    async def _execute_alert_workflow(self, db, alert: AlertORM):
        """Execute complete alert workflow"""
        
        # Get severity rules
        rules = self.SEVERITY_RULES.get(
            AlertSeverity(alert.severity), 
            self.SEVERITY_RULES[AlertSeverity.MEDIUM]
        )
        
        # 1. Stop robot if critical
        if rules['stop_robot']:
            await self._emergency_stop_robot(alert.robot_id)
        
        # 2. Send notifications
        if rules['notify_immediately']:
            await self._send_immediate_notifications(alert, rules['escalate_to'])
        
        # 3. Log to audit trail
        await self._log_alert_to_audit(alert)
        
        # 4. Schedule auto-resolution if configured
        if rules['auto_resolve_timeout']:
            await self._schedule_auto_resolution(alert, rules['auto_resolve_timeout'])
        
        # 5. Trigger WebSocket broadcast
        await self._broadcast_to_clients(alert)
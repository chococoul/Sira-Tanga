# src/workflows/alert_resolution.py
class AlertResolutionWorkflow:
    """Automated alert resolution workflow"""
    
    async def resolve_alert(
        self, 
        db: AsyncSession, 
        alert_id: str, 
        resolution: Dict
    ):
        alert = await db.get(AlertORM, alert_id)
        
        # Record resolution
        alert.is_resolved = True
        alert.resolved_at = datetime.utcnow()
        alert.resolved_by = resolution.get('resolved_by', 'system')
        alert.resolution_note = resolution.get('note', '')
        
        # Update robot status if needed
        if resolution.get('reset_robot'):
            await self._reset_robot_status(db, alert.robot_id)
        
        # Create resolution event
        await self._log_resolution_event(alert, resolution)
        
        await db.commit()
        
        # Broadcast resolution
        await self._broadcast_resolution(alert)
        
        return alert
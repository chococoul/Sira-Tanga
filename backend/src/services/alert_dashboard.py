# src/services/alert_dashboard.py
class AlertDashboardService:
    """Provides real-time alert statistics for dashboard"""
    
    async def get_live_stats(self, db: AsyncSession) -> Dict:
        """Get real-time alert statistics"""
        
        # Critical alerts in last hour
        critical_count = await self._count_alerts_by_severity(db, 'critical', hours=1)
        
        # Alerts by district
        alerts_by_district = await self._get_alerts_by_district(db)
        
        # Resolution time metrics
        avg_resolution_time = await self._get_avg_resolution_time(db)
        
        return {
            'active_alerts': {
                'critical': critical_count,
                'total': await self._count_active_alerts(db)
            },
            'hotspots': alerts_by_district,
            'performance': {
                'avg_resolution_minutes': avg_resolution_time,
                'resolution_rate': await self._get_resolution_rate(db)
            },
            'timestamp': datetime.utcnow().isoformat()
        }
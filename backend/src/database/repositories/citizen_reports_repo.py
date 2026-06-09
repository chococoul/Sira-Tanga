from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

from src.database.orm_models import CitizenReportORM

class CitizenReportsRepository:
    
    async def create(self, db: AsyncSession, data: Dict[str, Any]) -> CitizenReportORM:
        """Crée un nouveau signalement citoyen"""
        report = CitizenReportORM(**data)
        db.add(report)
        await db.commit()
        await db.refresh(report)
        return report
    
    async def get_by_id(self, db: AsyncSession, report_id: str) -> Optional[CitizenReportORM]:
        """Récupère un signalement par ID"""
        query = select(CitizenReportORM).where(CitizenReportORM.id == report_id)
        result = await db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        db: AsyncSession,
        status: Optional[str] = None,
        intent: Optional[str] = None,
        channel: Optional[str] = None,
        limit: int = 50,
        offset: int = 0
    ) -> List[CitizenReportORM]:
        """Liste les signalements avec filtres"""
        query = select(CitizenReportORM)
        
        if status:
            query = query.where(CitizenReportORM.status == status)
        if intent:
            query = query.where(CitizenReportORM.parsed_intent == intent)
        if channel:
            query = query.where(CitizenReportORM.channel == channel)
        
        query = query.order_by(CitizenReportORM.created_at.desc())
        query = query.offset(offset).limit(limit)
        
        result = await db.execute(query)
        return result.scalars().all()
    
    async def update_status(
        self,
        db: AsyncSession,
        report_id: str,
        status: str,
        alert_id: Optional[str] = None
    ) -> Optional[CitizenReportORM]:
        """Met à jour le statut d'un signalement"""
        report = await self.get_by_id(db, report_id)
        if not report:
            return None
        
        report.status = status
        report.updated_at = datetime.utcnow()
        
        if alert_id:
            report.converted_alert_id = alert_id
        
        await db.commit()
        await db.refresh(report)
        return report
    
    async def get_stats(self, db: AsyncSession) -> Dict[str, Any]:
        """Statistiques pour le dashboard"""
        # Total
        total_query = select(func.count(CitizenReportORM.id))
        total = (await db.execute(total_query)).scalar()
        
        # Par statut
        status_query = select(
            CitizenReportORM.status,
            func.count(CitizenReportORM.id)
        ).group_by(CitizenReportORM.status)
        status_results = (await db.execute(status_query)).all()
        
        # Par intention
        intent_query = select(
            CitizenReportORM.parsed_intent,
            func.count(CitizenReportORM.id)
        ).group_by(CitizenReportORM.parsed_intent)
        intent_results = (await db.execute(intent_query)).all()
        
        # Par canal
        channel_query = select(
            CitizenReportORM.channel,
            func.count(CitizenReportORM.id)
        ).group_by(CitizenReportORM.channel)
        channel_results = (await db.execute(channel_query)).all()
        
        return {
            "total_reports": total or 0,
            "by_status": {row[0]: row[1] for row in status_results},
            "by_intent": {row[0]: row[1] for row in intent_results},
            "by_channel": {row[0]: row[1] for row in channel_results},
            "last_updated": datetime.utcnow().isoformat()
        }


# Instance singleton
citizen_reports_repo = CitizenReportsRepository()
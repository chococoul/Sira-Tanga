from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.database.repositories.alerts_repo_sql import alerts_repo

router = APIRouter(tags=["Alerts"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()   # ✅ IMPORTANT

@router.get("/geojson")
async def alerts_geojson(db: AsyncSession = Depends(get_db)):
    return await alerts_repo.get_geojson(db)
@router.get("/")
async def list_alerts(db: AsyncSession = Depends(get_db)):
    return await alerts_repo.get_all(db)


@router.get("/{alert_id}")
async def get_alert(alert_id: str, db: AsyncSession = Depends(get_db)):
    a = await alerts_repo.get(db, alert_id)
    if not a:
        raise HTTPException(404, "Alert not found")
    return a


@router.post("/")
async def create_alert(data: dict, db: AsyncSession = Depends(get_db)):
    return await alerts_repo.create(db, data)


@router.post("/{alert_id}/resolve")
async def resolve_alert(alert_id: str, db: AsyncSession = Depends(get_db)):
    a = await alerts_repo.get(db, alert_id)
    if not a:
        raise HTTPException(404, "Alert not found")
    return await alerts_repo.update(db, a, {"is_resolved": True, "status": "resolved"})

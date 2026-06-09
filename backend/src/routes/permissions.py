from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.services.permission_service import permission_service

router = APIRouter(prefix="/permissions", tags=["Permissions"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()


@router.get("/")
async def list_permissions(db: AsyncSession = Depends(get_db)):
    return await permission_service.get_all(db)


@router.post("/")
async def create_permission(data: dict, db: AsyncSession = Depends(get_db)):
    return await permission_service.create(db, data)
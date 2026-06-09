from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.services.robot_service import robot_service

router = APIRouter(tags=["Robots"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()   # ✅ IMPORTANT
@router.get("/geojson")
async def robots_geojson(db: AsyncSession = Depends(get_db)):
    return await robot_service.get_robots_geojson(db)

@router.get("/")
async def list_robots(db: AsyncSession = Depends(get_db)):
    return await robot_service.get_all_robots(db)


@router.get("/{robot_id}")
async def get_robot(robot_id: str, db: AsyncSession = Depends(get_db)):
    robot = await robot_service.get_robot_by_id(robot_id, db)
    if not robot:
        raise HTTPException(404, "Robot not found")
    return robot


@router.post("/")
async def create_robot(data: dict, db: AsyncSession = Depends(get_db)):
    return await robot_service.create_robot(data, db)


@router.patch("/{robot_id}")
async def update_robot(robot_id: str, data: dict, db: AsyncSession = Depends(get_db)):
    updated = await robot_service.update_robot(robot_id, data, db)
    if not updated:
        raise HTTPException(404, "Robot not found")
    return updated


@router.delete("/{robot_id}")
async def delete_robot(robot_id: str, db: AsyncSession = Depends(get_db)):
    ok = await robot_service.delete_robot(robot_id, db)
    if not ok:
        raise HTTPException(404, "Robot not found")
    return {"deleted": True}


@router.post("/{robot_id}/command")
async def robot_command(robot_id: str, command: dict, db: AsyncSession = Depends(get_db)):
    return await robot_service.execute_robot_command(robot_id, command, db)
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.database.repositories.missions_repo_sql import missions_repo
from src.services.mission_engine import mission_engine

router = APIRouter(tags=["Missions"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()   # ✅ IMPORTANT


# ✅ NEW — route for GeoJSON (must be BEFORE /{mission_id})
@router.get("/geojson")
async def missions_geojson(db: AsyncSession = Depends(get_db)):
    return await missions_repo.get_geojson(db)

@router.get("/")
async def list_missions(db: AsyncSession = Depends(get_db)):
    return await missions_repo.get_all(db)

@router.get("/with-robots")
async def list_missions_with_robots(db: AsyncSession = Depends(get_db)):
    # When you need robot details for UI
    return await missions_repo.get_all_for_display(db)

@router.get("/{mission_id}")
async def get_mission(mission_id: str, db: AsyncSession = Depends(get_db)):
    m = await missions_repo.get(db, mission_id)
    if not m:
        raise HTTPException(404, "Mission not found")
    return m


@router.post("/")
async def create_mission(data: dict, db: AsyncSession = Depends(get_db)):
    return await missions_repo.create(db, data)


@router.patch("/{mission_id}")
async def update_mission(mission_id: str, data: dict, db: AsyncSession = Depends(get_db)):
    m = await missions_repo.get(db, mission_id)
    if not m:
        raise HTTPException(404, "Mission not found")
    return await missions_repo.update(db, m, data)


@router.delete("/{mission_id}")
async def delete_mission(mission_id: str, db: AsyncSession = Depends(get_db)):
    ok = await missions_repo.delete(db, mission_id)
    if not ok:
        raise HTTPException(404, "Mission not found")
    return {"deleted": True}


# @router.post("/{mission_id}/assign")
# async def assign_robot(mission_id: str, db: AsyncSession = Depends(get_db)):
#     m = await missions_repo.get(db, mission_id)
#     if not m:
#         raise HTTPException(404, "Mission not found")
#     robot = await mission_engine.assign_robot(db, m)
#     return {"assigned_robot": robot}


# @router.post("/{mission_id}/start")
# async def start_mission(mission_id: str, db: AsyncSession = Depends(get_db)):
#     m = await missions_repo.get(db, mission_id)
#     if not m:
#         raise HTTPException(404, "Mission not found")
#     await mission_engine.start_mission(db, m)
#     return {"status": "in_progress"}



    # ======================
# 🚀 MISSION ACTIONS
# ======================

@router.post("/{mission_id}/assign")
async def assign_robot(mission_id: str, db: AsyncSession = Depends(get_db)):
    mission = await missions_repo.get(db, mission_id)
    if not mission:
        raise HTTPException(404, "Mission not found")

    robot = await mission_engine.assign_robot(db, mission)
    if not robot:
        raise HTTPException(409, "No available robot")

    return {"assigned_robot": robot.id}


@router.post("/{mission_id}/start")
async def start_mission(mission_id: str, db: AsyncSession = Depends(get_db)):
    # For actions, use lightweight fetch
    mission = await missions_repo.get(db, mission_id)
    
    if not mission:
        raise HTTPException(404, "Mission not found")
    
    if mission.status not in (None, "pending"):
        raise HTTPException(409, "Mission cannot be started")
    
    # Engine will fetch robot separately if needed
    await mission_engine.start_mission(db, mission)
    return {"status": "in_progress"}


@router.post("/{mission_id}/complete")
async def complete_mission(mission_id: str, db: AsyncSession = Depends(get_db)):
    mission = await missions_repo.get(db, mission_id)
    if not mission:
        raise HTTPException(404, "Mission not found")

    if mission.status != "in_progress":
        raise HTTPException(409, "Mission is not in progress")

    await mission_engine.complete_mission(db, mission)
    return {"status": "completed"}


@router.post("/{mission_id}/cancel")
async def cancel_mission(mission_id: str, db: AsyncSession = Depends(get_db)):
    mission = await missions_repo.get(db, mission_id)
    if not mission:
        raise HTTPException(404, "Mission not found")

    if mission.status in ("completed", "cancelled"):
        raise HTTPException(409, "Mission cannot be cancelled")

    await mission_engine.cancel_mission(db, mission)
    return {"status": "cancelled"}
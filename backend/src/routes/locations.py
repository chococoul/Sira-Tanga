from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.database.repositories.locations_repo_sql import locations_repo
from src.services.geocoding_service import geocoding_service
from src.database.orm_models import RegionORM, TownORM, DistrictORM

router = APIRouter(tags=["Locations"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()   # ✅ IMPORTANT


@router.get("/list")
async def list_locations(db: AsyncSession = Depends(get_db)):
    regions = await locations_repo.get_all_regions(db)
    out = []
    for r in regions:
        out.append({
            "id": r.id,
            "name": r.name,
            "lat": r.lat,
            "lon": r.lon,
            "towns": [
                {
                    "id": t.id,
                    "name": t.name,
                    "lat": t.lat,
                    "lon": t.lon,
                    "districts": [
                        {
                            "id": d.id,
                            "name": d.name,
                            "lat": d.lat,
                            "lon": d.lon
                        }
                        for d in t.districts
                    ]
                }
                for t in r.towns
            ]
        })
    return out


@router.post("/region")
async def create_region(data: dict, db: AsyncSession = Depends(get_db)):
    return await locations_repo.create_region(db, data)


@router.post("/town")
async def create_town(data: dict, db: AsyncSession = Depends(get_db)):
    region = await locations_repo.get_region(db, data["region_id"])
    if not region:
        raise HTTPException(400, "Invalid region_id")
    return await locations_repo.create_town(db, data)


@router.post("/district")
async def create_district(data: dict, db: AsyncSession = Depends(get_db)):
    town = await locations_repo.get_town(db, data["town_id"])
    if not town:
        raise HTTPException(400, "Invalid town_id")
    return await locations_repo.create_district(db, data)

@router.put("/district/{district_id}/coords")
async def update_district_coords(district_id: str, payload: dict, db: AsyncSession = Depends(get_db)):
    lat = payload.get("lat")
    lon = payload.get("lon")

    q = await db.execute(select(DistrictORM).where(DistrictORM.id == district_id))
    district = q.scalar_one_or_none()

    if not district:
        raise HTTPException(404, "District not found")

    district.lat = lat
    district.lon = lon
    district.updated_at = datetime.utcnow()

    await db.commit()
    return {"status": "OK", "message": "Coordinates updated"}
@router.post("/geocode/region/{region_id}")
async def geocode_region(region_id: str, db: AsyncSession = Depends(get_db)):
    region = await locations_repo.get_region(db, region_id)
    if not region:
        raise HTTPException(404, "Region not found")
    lat, lon = await geocoding_service.geocode_region(db, region)
    return {"region": region.name, "lat": lat, "lon": lon}
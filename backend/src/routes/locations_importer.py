from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from pathlib import Path
import shutil

from sqlalchemy.ext.asyncio import AsyncSession
from src.database.sql_database import SessionLocal
from src.services.location_importer_sql import import_legacy_locations_sql

router = APIRouter(prefix="/locations", tags=["Location Importer"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()   # ✅ IMPORTANT

@router.post("/importLegacy")
async def import_legacy(file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    if not file.filename.endswith(".json"):
        raise HTTPException(400, "Fichier JSON requis.")

    temp_path = Path("temp_legacy.json")

    with temp_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    result = await import_legacy_locations_sql(temp_path, db)

    temp_path.unlink(missing_ok=True)

    return result
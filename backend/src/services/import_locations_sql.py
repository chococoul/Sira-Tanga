import json
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.orm_models import RegionORM, TownORM, DistrictORM


async def import_legacy_locations_sql(file_path: Path, db: AsyncSession):
    """
    Importe un fichier JSON hiérarchique contenant :
    - regions[]
      - towns[]
        - districts[]

    Et insère le tout dans SQL Server via SQLAlchemy ORM
    """

    if not file_path.exists():
        raise Exception("File not found")

    # Charger le JSON
    with file_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    # Vérifier la structure attendue
    if "regions" not in data:
        raise Exception("Invalid JSON: 'regions' missing at root level")

    imported_regions = 0
    imported_towns = 0
    imported_districts = 0

    # Parcourir les régions
    for region in data["regions"]:
        region_id = region["id"]
        region_name = region["name"]

        # Vérifier si la région existe déjà
        exists = await db.get(RegionORM, region_id)
        if not exists:
            db.add(RegionORM(
                id=region_id,
                name=region_name,
                lat=None,
                lon=None
            ))
            imported_regions += 1

        # Parcourir les communes (towns)
        for town in region.get("towns", []):
            town_id = town["id"]
            town_name = town["name"]

            exists = await db.get(TownORM, town_id)
            if not exists:
                db.add(TownORM(
                    id=town_id,
                    name=town_name,
                    region_id=region_id,
                    lat=None,
                    lon=None
                ))
                imported_towns += 1

            # Parcourir les districts
            for dist in town.get("districts", []):
                dist_id = dist["id"]
                dist_name = dist["name"]

                exists = await db.get(DistrictORM, dist_id)
                if not exists:
                    db.add(DistrictORM(
                        id=dist_id,
                        name=dist_name,
                        town_id=town_id,
                        lat=None,
                        lon=None
                    ))
                    imported_districts += 1

    # Commit global après toutes les insertions
    await db.commit()

    return {
        "status": "success",
        "regions_imported": imported_regions,
        "towns_imported": imported_towns,
        "districts_imported": imported_districts
    }
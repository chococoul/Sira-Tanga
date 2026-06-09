import json
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.repositories.locations_repo_sql import locations_repo


async def import_legacy_locations_sql(file_path: Path, db: AsyncSession):
    if not file_path.exists():
        raise Exception("File not found")

    with file_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    if "regions" not in data:
        raise Exception("Invalid JSON: 'regions' missing")

    imported_regions = 0
    imported_towns = 0
    imported_districts = 0

    for region in data["regions"]:
        region_id = region["id"]
        name = region["name"]

        existing = await locations_repo.get_region(db, region_id)
        if not existing:
            await locations_repo.create_region(db, {"id": region_id, "name": name})
            imported_regions += 1

        for town in region.get("towns", []):
            town_id = town["id"]
            tname = town["name"]

            existing = await locations_repo.get_town(db, town_id)
            if not existing:
                await locations_repo.create_town(
                    db, {"id": town_id, "name": tname, "region_id": region_id}
                )
                imported_towns += 1

            for dist in town.get("districts", []):
                dist_id = dist["id"]
                dname = dist["name"]

                existing = await locations_repo.get_district(db, dist_id)
                if not existing:
                    await locations_repo.create_district(
                        db,
                        {
                            "id": dist_id,
                            "name": dname,
                            "town_id": town_id,
                            "lat": None,
                            "lon": None,
                        }
                    )
                    imported_districts += 1

    return {
        "status": "success",
        "regions_imported": imported_regions,
        "towns_imported": imported_towns,
        "districts_imported": imported_districts
    }
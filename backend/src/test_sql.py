import sys, os
# ✅ Ajoute backend/ au PYTHONPATH
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import asyncio
from src.database.sql_database import SessionLocal
from src.database.repositories.locations_repo_sql import locations_repo

async def test():
    print("✅ Test SQL démarré")
    async with SessionLocal() as db:
        regions = await locations_repo.get_all_regions(db)
        print("✅ Regions chargées:", len(regions))

        for r in regions[:5]:
            print("➡️", r.id, "-", r.name)

asyncio.run(test())
import sys, os

# ✅ Ajoute le dossier parent (backend/) au PYTHONPATH
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, BASE_DIR)

import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import asyncio
import httpx
from src.database.sql_database import SessionLocal
from src.database.orm_models import RegionORM, TownORM, DistrictORM
from src.database.repositories.locations_repo_sql import locations_repo


async def geocode(name: str):
    """
    Tente de géocoder un nom via Nominatim.
    Retourne (lat, lon) ou (None, None)
    """
    url = "https://nominatim.openstreetmap.org/search"
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            r = await client.get(
                url,
                params={"q": name, "format": "json", "limit": 1},
                headers={"User-Agent": "SiraTanga/1.0 (contact@siratanga.ml)"}
            )
            data = r.json()
            if not data:
                return None, None
            return float(data[0]["lat"]), float(data[0]["lon"])
        except Exception:
            return None, None


async def geocode_bamako_districts():
    print("✅ Début du géocodage des QUARTIERS DE BAMAKO uniquement…")

    async with SessionLocal() as db:
        
        # ✅ Trouver la région Bamako
        bamako = await db.execute(
            RegionORM.__table__.select().where(RegionORM.name.ilike("Bamako"))
        )
        region_row = bamako.fetchone()

        if not region_row:
            print("❌ Région Bamako introuvable dans la base SQL.")
            return
        
        region = await db.get(RegionORM, region_row.id)
        print(f"✅ Région trouvée : {region.name}")
        
        # ✅ Récupérer les communes de Bamako
        towns = await locations_repo.get_towns_by_region(db, region.id)
        print(f"✅ {len(towns)} communes trouvées dans Bamako.")

        
        # ✅ Géocoder les QUARTIERS
        for town in towns:
            print(f"\n🏙️ Commune : {town.name}")

            districts = await locations_repo.get_districts_by_town(db, town.id)
            print(f"   ➜ {len(districts)} quartiers")

            for district in districts:
                query = f"{district.name}, {town.name}, Bamako, Mali"
                lat, lon = await geocode(query)

                if lat:
                    district.lat = lat
                    district.lon = lon
                    await db.commit()
                    print(f"     ✅ {district.name} → {lat}, {lon}")
                else:
                    print(f"     ❌ {district.name} introuvable")

                await asyncio.sleep(1)  # ✅ Respect Nominatim
                
    print("\n🎉 Géocodage des quartiers de Bamako terminé !")


if __name__ == "__main__":
    asyncio.run(geocode_bamako_districts())
import sys, os

# ✅ Ajoute le dossier parent (backend/) au PYTHONPATH
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, BASE_DIR)
import asyncio
import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from src.database.sql_database import SessionLocal
from src.database.orm_models import RegionORM, TownORM, DistrictORM
from src.database.repositories.locations_repo_sql import locations_repo


NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"


async def geocode(full_name: str):
    """Retourne (lat, lon) depuis Nominatim, sinon (None, None)"""
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            r = await client.get(
                NOMINATIM_URL,
                params={"q": full_name, "format": "json", "limit": 1},
                headers={"User-Agent": "SiraTanga/1.0 (contact@example.com)"}
            )
            data = r.json()
            if not data:
                return None, None
            return float(data[0]["lat"]), float(data[0]["lon"])
        except Exception:
            return None, None


async def geocode_all():
    print("✅ Début du géocodage complet du Mali…")

    async with SessionLocal() as db:
        # ===============================
        # ✅ 1. Géocoder les RÉGIONS
        # ===============================
        print("\n🌍 Géocodage des régions…")
        regions = await locations_repo.get_all_regions(db)

        for region in regions:
            full = f"{region.name}, Mali"
            lat, lon = await geocode(full)

            if lat:
                region.lat = lat
                region.lon = lon
                await db.commit()
                print(f"✅ Région: {region.name} → {lat}, {lon}")
            else:
                print(f"❌ Région NON trouvée : {region.name}")

            await asyncio.sleep(1)  # rate-limit Nominatim

        # ===============================
        # ✅ 2. Géocoder les COMMUNES
        # ===============================
        print("\n🏙️ Géocodage des communes…")
        for region in regions:
            for town in region.towns:
                full = f"{town.name}, {region.name}, Mali"
                lat, lon = await geocode(full)

                if lat:
                    town.lat = lat
                    town.lon = lon
                    await db.commit()
                    print(f"✅ Commune: {town.name} → {lat}, {lon}")
                else:
                    print(f"❌ Commune NON trouvée : {town.name}")

                await asyncio.sleep(1)

        # ===============================
        # ✅ 3. Géocoder les QUARTIERS
        # ===============================
        print("\n🏘️ Géocodage des quartiers…")
        for region in regions:
            for town in region.towns:
                for district in town.districts:
                    full = f"{district.name}, {town.name}, {region.name}, Mali"
                    lat, lon = await geocode(full)

                    if lat:
                        district.lat = lat
                        district.lon = lon
                        await db.commit()
                        print(f"✅ Quartier: {district.name} → {lat}, {lon}")
                    else:
                        print(f"❌ Quartier NON trouvé : {district.name}")

                    await asyncio.sleep(1)

    print("\n🎉 Géocodage complet TERMINÉ !")


if __name__ == "__main__":
    asyncio.run(geocode_all())
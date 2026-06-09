import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from src.database.orm_models import RegionORM, TownORM, DistrictORM


async def geocode_name(full_name: str):
    async with httpx.AsyncClient() as client:
        r = await client.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": full_name, "format": "json", "limit": 1},
            headers={"User-Agent": "SiraTanga/1.0"}
        )

        if r.status_code != 200 or not r.json():
            return None, None

        data = r.json()[0]
        return float(data["lat"]), float(data["lon"])


class GeocodingService:
    async def geocode_region(self, db: AsyncSession, region: RegionORM):
        full = f"{region.name}, Mali"
        lat, lon = await geocode_name(full)
        if lat:
            region.lat = lat
            region.lon = lon
            await db.commit()
        return lat, lon

    async def geocode_town(self, db: AsyncSession, town: TownORM):
        full = f"{town.name}, {town.region.name}, Mali"
        lat, lon = await geocode_name(full)
        if lat:
            town.lat = lat
            town.lon = lon
            await db.commit()
        return lat, lon

    async def geocode_district(self, db: AsyncSession, district: DistrictORM):
        town = district.town
        region = town.region
        full = f"{district.name}, {town.name}, {region.name}, Mali"
        lat, lon = await geocode_name(full)
        if lat:
            district.lat = lat
            district.lon = lon
            await db.commit()
        return lat, lon


geocoding_service = GeocodingService()
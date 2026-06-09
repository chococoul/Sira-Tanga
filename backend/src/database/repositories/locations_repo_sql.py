from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.orm_models import RegionORM, TownORM, DistrictORM


class LocationsRepositorySQL:

    # ================================================================
    # ✅ REGIONS
    # ================================================================
    async def get_all_regions(self, db: AsyncSession):
        result = await db.execute(
            select(RegionORM)
            .options(
                selectinload(RegionORM.towns)
                .selectinload(TownORM.districts)
            )
        )
        return result.scalars().unique().all()

    async def get_region(self, db: AsyncSession, region_id: str):
        return await db.get(RegionORM, region_id)

    async def create_region(self, db: AsyncSession, data: dict):
        region = RegionORM(**data)
        db.add(region)
        await db.commit()
        await db.refresh(region)
        return region

    async def update_region(self, db: AsyncSession, region: RegionORM, data: dict):
        for key, value in data.items():
            if hasattr(region, key) and value is not None:
                setattr(region, key, value)
        await db.commit()
        await db.refresh(region)
        return region

    async def delete_region(self, db: AsyncSession, region: RegionORM):
        await db.delete(region)
        await db.commit()
        return True

    # ================================================================
    # ✅ TOWNS
    # ================================================================
    async def get_towns_by_region(self, db: AsyncSession, region_id: str):
        result = await db.execute(
            select(TownORM).where(TownORM.region_id == region_id)
        )
        return result.scalars().all()

    async def get_town(self, db: AsyncSession, town_id: str):
        return await db.get(TownORM, town_id)

    async def create_town(self, db: AsyncSession, data: dict):
        town = TownORM(**data)
        db.add(town)
        await db.commit()
        await db.refresh(town)
        return town

    # ================================================================
    # ✅ DISTRICTS
    # ================================================================
    async def get_districts_by_town(self, db: AsyncSession, town_id: str):
        result = await db.execute(
            select(DistrictORM).where(DistrictORM.town_id == town_id)
        )
        return result.scalars().all()

    async def get_district(self, db: AsyncSession, district_id: str):
        return await db.get(DistrictORM, district_id)

    async def create_district(self, db: AsyncSession, data: dict):
        district = DistrictORM(**data)
        db.add(district)
        await db.commit()
        await db.refresh(district)
        return district

    async def update_district(self, db: AsyncSession, district: DistrictORM, data: dict):
        for key, value in data.items():
            if hasattr(district, key) and value is not None:
                setattr(district, key, value)
        await db.commit()
        await db.refresh(district)
        return district

    async def get_all_districts(self, db: AsyncSession):
        """Récupère tous les districts actifs"""
        result = await db.execute(
            select(DistrictORM).where(DistrictORM.is_active == True)
        )
        return result.scalars().all()
    
    async def search_district_by_name(self, db: AsyncSession, name: str):
        """
        Recherche un district par nom (recherche partielle, insensible à la casse)
        Utilisé par le module Citizen Reports pour géolocaliser les signalements SMS/USSD
        """
        result = await db.execute(
            select(DistrictORM).where(
                DistrictORM.name.ilike(f"%{name}%"),
                DistrictORM.is_active == True
            )
        )
        return result.scalars().first()
    
    async def get_town_by_id(self, db: AsyncSession, town_id: str):
        """Récupère un town par son ID (alias pour get_town)"""
        return await db.get(TownORM, town_id)

locations_repo = LocationsRepositorySQL()
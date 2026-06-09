# src/services/geo_resolver.py

class GeoResolver:

    async def resolve(self, db, alert: dict) -> dict:
        """Resolve district/town/region from alert or robot coordinates."""

        lat, lon = self._extract_coordinates(alert)

        if not lat or not lon:
            return {}

        district = await self._find_nearest_district(db, lat, lon)

        if not district:
            return {}

        return {
            "district_id": district.id,
            "town_id": district.town_id,
            "region_id": district.town.region_id,
        }


    def _extract_coordinates(self, alert: dict):
        """Extract location from alert or robot data."""
        # 1) Alerte possède location
        if alert.get("location"):
            loc = alert["location"]
            return loc.get("lat"), loc.get("lon")

        # 2) Sinon position robot enrichie
        return alert.get("robot_lat"), alert.get("robot_lon")


    async def _find_nearest_district(self, db, lat, lon):
        """Find district by closest coordinates."""
        districts = await db.execute(DistrictORM.__table__.select())
        districts = districts.fetchall()

        best, best_dist = None, 999999

        for d in districts:
            if d.lat is None or d.lon is None:
                continue
            dist = abs(d.lat - lat) + abs(d.lon - lon)
            if dist < best_dist:
                best = d
                best_dist = dist

        return best
# backend/src/simulation/simulator.py
import asyncio
import random
from datetime import datetime

from src.services.websocket_manager import manager
from src.database import get_database

async def simulate_loop():
    robots_repo = get_database("robots_repo")
    missions_repo = get_database("missions_repo")

    while True:
        # --- 1) Maj des robots existants (réels) ---
        robots = robots_repo.read_all() or []
        for robot in robots:
            r = robot.model_dump() if hasattr(robot, "model_dump") else robot.dict()
            robot_id = r["id"]
            status = r.get("status")
            battery = float(r.get("battery_level", 0.0))
            lat = float(r.get("latitude"))
            lon = float(r.get("longitude"))

            # Mouvement léger
            if status in ("idle", "on_mission"):
                lat += random.uniform(-0.00025, 0.00025)
                lon += random.uniform(-0.00025, 0.00025)

            # Batterie
            if status == "on_mission":
                battery = max(0.0, battery - random.uniform(0.2, 0.6))
                if battery <= 15:
                    status = "charging"
            elif status == "charging":
                battery = min(100.0, battery + 1.5)
                if battery >= 95:
                    status = "idle"

            robots_repo.update(robot_id, {
                "latitude": lat,
                "longitude": lon,
                "battery_level": battery,
                "status": status,
                "updated_at": datetime.utcnow().isoformat()
            })

        # --- 2) Missions (optionnel) ---
        missions = missions_repo.read_all() or []
        if missions:
            # Exemple trivial : bouger le 1er point si pas de mission_data géométrique
            m = missions[0]
            md = m.model_dump() if hasattr(m, "model_dump") else dict(m)
            mid = md["id"]
            # si la mission n'a pas geo explicite (area/path), on bouge un point lat/lon de compat
            if "mission_data" not in md:
                md["lat"] = float(md.get("lat", 12.65)) + random.uniform(-0.0005, 0.0005)
                md["lon"] = float(md.get("lon", -7.99)) + random.uniform(-0.0005, 0.0005)
                missions_repo.update(mid, md)

        # --- 3) Réveille les dashboards (WS) ---
        await manager.broadcast_to_type({
            "type": "simulation_tick",
            "timestamp": datetime.utcnow().isoformat()
        }, "dashboard")

        await asyncio.sleep(3)
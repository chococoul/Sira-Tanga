# backend/src/simulation/simulation_state.py
from datetime import datetime

# État mémoire minimal (optionnel). Si tu utilises la DB JSON, cette graine
# ne sera pas utilisée par le simulateur "réel DB". On la garde pour fallback.
ROBOTS: dict[str, dict] = {}
MISSIONS: list[dict] = []

def seed():
    """Optionnel : initialise un robot & une mission si la DB est vide."""
    if ROBOTS or MISSIONS:
        return

    now = datetime.utcnow().isoformat()

    ROBOTS.update({
        "robot_001": {
            "id": "robot_001",
            "name": "Sira-101",
            "model": "Sira-Tanga V1",
            "battery_level": 92.0,
            "status": "idle",
            "latitude": 12.651,
            "longitude": -7.991,
            "created_at": now,
            "updated_at": now,
        }
    })

    MISSIONS.append({
        "id": "mission_001",
        "name": "Nettoyage ACI",
        "type": "cleaning",
        "priority": "medium",
        "status": "in_progress",
        "robot_id": "robot_001",
        "scheduled_for": now,
        "estimated_duration": 90,
        "lat": 12.652,
        "lon": -7.987,
        "has_area": False,
        "has_path": True
    })
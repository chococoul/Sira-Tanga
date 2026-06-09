from src.application.event_bus.base_event import BaseEvent

class AlertResolvedEvent(BaseEvent):
    event_type = "alert.resolved"
    alert_id: str
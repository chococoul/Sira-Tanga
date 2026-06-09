from src.application.event_bus.base_event import BaseEvent

class AlertUpdatedEvent(BaseEvent):
    event_type = "alert.updated"
    alert_id: str
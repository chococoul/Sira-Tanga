from src.application.event_bus.base_event import BaseEvent

class AlertCreatedEvent(BaseEvent):
    event_type = "alert.created"
    alert_id: str
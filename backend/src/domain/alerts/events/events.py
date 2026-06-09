class AlertCreatedEvent(BaseEvent):
    alert_id: str

class AlertUpdatedEvent(BaseEvent):
    alert_id: str

class AlertResolvedEvent(BaseEvent):
    alert_id: str
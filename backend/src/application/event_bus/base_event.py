# src/application/event_bus/base_event.py

from datetime import datetime

class BaseEvent:
    def __init__(self, **kwargs):
        self.timestamp = datetime.utcnow().isoformat()
        for k, v in kwargs.items():
            setattr(self, k, v)
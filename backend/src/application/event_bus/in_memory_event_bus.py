# src/application/event_bus/in_memory_event_bus.py

import asyncio
from collections import defaultdict
from src.application.event_bus.event_bus_interface import EventBusInterface

class InMemoryEventBus(EventBusInterface):
    
    def __init__(self):
        self.subscribers = defaultdict(list)

    async def publish(self, event):
        handlers = self.subscribers[event.event_type]
        for handler in handlers:
            asyncio.create_task(handler(event))

    async def subscribe(self, event_type, handler):
        self.subscribers[event_type].append(handler)
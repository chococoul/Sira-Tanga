# src/application/event_bus/event_bus_interface.py

from abc import ABC, abstractmethod

class EventBusInterface(ABC):

    @abstractmethod
    async def publish(self, event):
        pass

    @abstractmethod
    async def subscribe(self, event_type, handler):
        pass
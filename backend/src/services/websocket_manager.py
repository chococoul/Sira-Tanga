# backend/src/services/websocket_manager.py
from fastapi import WebSocket
from typing import Dict, List

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {
            "robots": [],
            "dashboard": [],
            "control": []
        }
    
    async def connect(self, websocket: WebSocket, client_type: str):
        await websocket.accept()
        if client_type in self.active_connections:
            self.active_connections[client_type].append(websocket)
    
    def disconnect(self, websocket: WebSocket, client_type: str):
        if client_type in self.active_connections:
            self.active_connections[client_type].remove(websocket)
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)
    
    async def broadcast_to_type(self, message: dict, client_type: str):
        if client_type in self.active_connections:
            for connection in self.active_connections[client_type]:
                try:
                    await connection.send_json(message)
                except:
                    pass
    
    async def broadcast_to_all(self, message: dict):
        for client_type in self.active_connections:
            await self.broadcast_to_type(message, client_type)

manager = ConnectionManager()
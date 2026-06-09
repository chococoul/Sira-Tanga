# src/infrastructure/websocket/websocket_manager.py

from fastapi import WebSocket
from typing import Dict, Set, DefaultDict
from collections import defaultdict
import json
import uuid


class WebsocketManager:
    """
    ✅ Senior-level WebSocket Manager
    - Manages all connections
    - Handles rooms
    - Handles user mapping
    - Supports broadcast + selective send
    """

    def __init__(self):
        # ALL CONNECTED CLIENTS
        self.active_connections: Set[WebSocket] = set()

        # MAP ROOMS → websockets
        self.rooms: DefaultDict[str, Set[WebSocket]] = defaultdict(set)

        # MAP websocket → user_id
        self.user_map: Dict[WebSocket, str] = {}

        # MAP user_id → websocket
        self.reverse_user_map: Dict[str, WebSocket] = {}

    # -----------------------------------------------------------------------
    # ✅ CONNECTION MANAGEMENT
    # -----------------------------------------------------------------------
    async def connect(self, websocket: WebSocket, user_id: str = None):
        await websocket.accept()
        self.active_connections.add(websocket)

        if user_id:
            self.user_map[websocket] = user_id
            self.reverse_user_map[user_id] = websocket

        print(f"✅ websocket connected: {user_id}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.discard(websocket)

        # Remove from rooms
        for room in self.rooms.values():
            room.discard(websocket)

        # Remove from user maps
        if websocket in self.user_map:
            user = self.user_map[websocket]
            del self.user_map[websocket]
            self.reverse_user_map.pop(user, None)

        print("❌ websocket disconnected")

    # -----------------------------------------------------------------------
    # ✅ ROOM MANAGEMENT
    # -----------------------------------------------------------------------
    async def join_room(self, websocket: WebSocket, room_name: str):
        self.rooms[room_name].add(websocket)
        print(f"🔗 Joined room {room_name}")

    async def leave_room(self, websocket: WebSocket, room_name: str):
        if room_name in self.rooms:
            self.rooms[room_name].discard(websocket)
            print(f"🚪 Left room {room_name}")

    # -----------------------------------------------------------------------
    # ✅ SENDING MESSAGES
    # -----------------------------------------------------------------------
    async def _send_json(self, websocket: WebSocket, event: str, data: dict):
        if websocket in self.active_connections:
            await websocket.send_text(
                json.dumps({"event": event, "data": data})
            )

    # ✅ SEND TO ONE USER
    async def send_to_user(self, user_id: str, event: str, data: dict):
        ws = self.reverse_user_map.get(user_id)
        if ws:
            await self._send_json(ws, event, data)

    # ✅ SEND TO EVERYONE IN A ROOM
    async def send_to_room(self, room_name: str, event: str, data: dict):
        for ws in self.rooms.get(room_name, []):
            await self._send_json(ws, event, data)

    # ✅ SEND TO ALL
    async def broadcast(self, event: str, data: dict):
        for ws in list(self.active_connections):
            await self._send_json(ws, event, data)

    # ✅ SEND TO MULTIPLE ROOMS
    async def send_to_rooms(self, room_list: list, event: str, data: dict):
        sent = set()
        for room_name in room_list:
            for ws in self.rooms.get(room_name, []):
                if ws not in sent:
                    sent.add(ws)
                    await self._send_json(ws, event, data)

    # -----------------------------------------------------------------------
    # ✅ HELPERS
    # -----------------------------------------------------------------------
    def is_user_online(self, user_id: str) -> bool:
        return user_id in self.reverse_user_map

    def get_room_clients(self, room_name: str):
        return list(self.rooms.get(room_name, []))


# ✅ Global instance (singleton)
WebsocketManagerInstance = WebsocketManager()
from fastapi import APIRouter, WebSocket
from src.infrastructure.websocket.websocket_manager import WebsocketManagerInstance

router = APIRouter()

@router.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await WebsocketManagerInstance.connect(websocket, user_id)

    try:
        while True:
            await websocket.receive_text()
    except:
        WebsocketManagerInstance.disconnect(websocket)
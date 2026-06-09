# # src/application/subscribers/websocket_listener.py

# from src.infrastructure.websocket.websocket_manager import WebsocketManager

# async def on_alert_created(event):
#     await WebsocketManager.broadcast(
#         "alert.created",
#         {"alert_id": event.alert_id, "timestamp": event.timestamp}
#     )
from src.infrastructure.websocket.websocket_manager import WebsocketManagerInstance

async def on_alert_created(event):
    await WebsocketManagerInstance.broadcast(
        "alert.created",
        {"alert_id": event.alert_id}
    )
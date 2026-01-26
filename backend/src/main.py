# backend/src/main.py - MODIFICATIONS
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
from datetime import datetime

# Import des routeurs (sans simulation)
from src.routes import robots, missions, alerts, auth
from src.routes import robots_extended, missions_extended, alerts_extended

from src.services.websocket_manager import manager
from src.services.robot_service import robot_service  # CHANGÉ ICI
from src.database import init_databases
# Add after other imports
from src.routes import test

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Démarrage de Sira Tanga API...")
    
    # Initialiser les bases de données
    databases = init_databases(data_dir="data")
    
    if databases.get("status") == "initialized":
        print(f"✅ Bases de données initialisées:")
        print(f"   🤖 Robots: {databases.get('robots').count() if databases.get('robots') else 0} entrées")
        print(f"   🎯 Missions: {databases.get('missions').count() if databases.get('missions') else 0} entrées")
        print(f"   ⚠️ Alertes: {databases.get('alerts').count() if databases.get('alerts') else 0} entrées")
    else:
        print("⚠️ Mode développement sans persistance activé")
        print(f"   - Message: {databases.get('message', 'Unknown error')}")
    
    # NE DÉMARREZ PAS LA SIMULATION
    # Le service robot_service n'a pas de simulation en arrière-plan
    
    print("✅ Service robot initialisé")
    print("🔗 Endpoints disponibles:")
    print(f"   - Base: /robots, /missions, /alerts, /auth")
    print(f"   - Étendus: /robots/v2, /missions/v2, /alerts/v2")
    
    yield
    
    # Shutdown
    print("👋 Arrêt de Sira Tanga API...")

# Create FastAPI app
app = FastAPI(
    title="Sira Tanga API",
    description="API pour le système de gestion de robots urbains autonomes",
    version="2.0.0",
    lifespan=lifespan
)

# ==================== CORS MIDDLEWARE ====================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Simplifié pour le développement
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== ROUTES PRINCIPALES ====================
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(robots.router, prefix="/robots", tags=["Robots"])
app.include_router(missions.router, prefix="/missions", tags=["Missions"])
app.include_router(alerts.router, prefix="/alerts", tags=["Alerts"])
# NE PAS INCLURE LA SIMULATION

# ==================== ROUTES ÉTENDUES ====================
app.include_router(robots_extended.router, prefix="/robots", tags=["Robots - Étendu"])
app.include_router(missions_extended.router, prefix="/missions", tags=["Missions - Étendu"])
app.include_router(alerts_extended.router, prefix="/alerts", tags=["Alerts - Étendu"])
# Add after other routers
app.include_router(test.router, prefix="/test", tags=["Test"])

# ==================== WEB SOCKET ====================
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket, "dashboard")
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming messages if needed
    except WebSocketDisconnect:
        manager.disconnect(websocket, "dashboard")

# ==================== HEALTH CHECK ====================
@app.get("/")
async def root():
    return {
        "message": "Sira Tanga API",
        "version": "2.0.0",
        "description": "Système de gestion de robots urbains autonomes",
        "docs": "/docs",
        "endpoints": {
            "robots": "/robots",
            "missions": "/missions", 
            "alerts": "/alerts",
            "auth": "/auth",
            "websocket": "/ws"
        }
    }

@app.get("/health")
async def health_check():
    from src.database import get_database
    
    robots_repo = get_database("robots_repo")
    missions_repo = get_database("missions_repo")
    alerts_repo = get_database("alerts_repo")
    
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "database": {
            "robots": robots_repo is not None,
            "missions": missions_repo is not None,
            "alerts": alerts_repo is not None
        },
        "service": {
            "robots_in_memory": len(robot_service.robots),
            "missions_in_memory": len(robot_service.missions),
            "alerts_in_memory": len(robot_service.alerts)
        }
    }

if __name__ == "__main__":
    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=True)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# ✅ WebSocket & EventBus
from src.routes.ws import router as ws_router
from src.application.event_bus.event_dispatcher import EventBus
from src.domain.alerts.events.alert_created_event import AlertCreatedEvent
from src.application.subscribers.websocket_listener import on_alert_created


# ✅ 1) CREATE APP
app = FastAPI(
    title="Sira Tanga API (SQL Server)",
    version="3.0.0"
)


# ✅ 2) EVENTBUS STARTUP
@app.on_event("startup")
async def app_startup():
    await EventBus.subscribe(AlertCreatedEvent.event_type, on_alert_created)


# ✅ 3) CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ✅ 4) IMPORT ROUTERS (ALL MODULES)
from src.routes.alerts import router as alerts_router
from src.routes.missions import router as missions_router
from src.routes.robots import router as robots_router
from src.routes.locations import router as locations_router

# ✅ NEW RBAC ROUTES
from src.routes.auth_routes import router as auth_router
from src.routes.users import router as users_router
from src.routes.roles import router as roles_router
from src.routes.permissions import router as permissions_router
from src.routes.citizen_reports import router as citizen_reports_router  # ✅ CORRECT

# ✅ 5) REGISTER ROUTES
app.include_router(auth_router)
app.include_router(users_router,      prefix="/users",      tags=["Users"])
app.include_router(roles_router)
app.include_router(permissions_router)

app.include_router(locations_router, prefix="/locations", tags=["Locations"])
app.include_router(robots_router,    prefix="/robots",    tags=["Robots"])
app.include_router(missions_router,  prefix="/missions",  tags=["Missions"])
app.include_router(alerts_router,    prefix="/alerts",    tags=["Alerts"])

# ✅ Citizen Reports (UNDP)
app.include_router(citizen_reports_router)  # ✅ CORRECT - pas besoin de prefix car déjà dans le router

# ✅ WebSocket AFTER app
app.include_router(ws_router, prefix="/ws", tags=["Websocket"])


# ✅ 6) BASIC INFO ROUTES
@app.get("/")
async def root():
    return {
        "message": "✅ Sira Tanga API — SQL Server mode",
        "version": "3.0.0",
        "docs": "/docs",
        "status": "running"
    }


@app.get("/health")
async def health():
    return {"status": "healthy", "database": "SQL Server"}


# ✅ 7) SHUTDOWN (FERME LES CONNEXIONS SQL)
from src.database.sql_database import engine

@app.on_event("shutdown")
async def shutdown_event():
    await engine.dispose()
# backend/src/routes/__init__.py
from .auth import router as auth_router
from .robots import router as robots_router
from .missions import router as missions_router
from .alerts import router as alerts_router
from .simulation import router as simulation_router

# Nouvelles routes étendues
from .robots_extended import router as robots_extended_router
from .missions_extended import router as missions_extended_router
from .alerts_extended import router as alerts_extended_router

__all__ = [
    'auth_router',
    'robots_router',
    'missions_router', 
    'alerts_router',
    'simulation_router',
    'robots_extended_router',    # <-- NOUVEAU
    'missions_extended_router',  # <-- NOUVEAU
    'alerts_extended_router',    # <-- NOUVEAU
]
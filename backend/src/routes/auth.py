# backend/src/routes/auth.py
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional
import uuid

router = APIRouter()
security = HTTPBearer()

# Utilisateurs mockés (en production, utiliser une base de données)
USERS = {
    "admin": {
        "username": "admin",
        "password": "sira2024",
        "role": "admin",
        "full_name": "Administrateur Sira"
    },
    "operator": {
        "username": "operator", 
        "password": "operator123",
        "role": "operator",
        "full_name": "Opérateur Municipal"
    }
}

class UserLogin(BaseModel):
    username: str
    password: str

class User(BaseModel):
    username: str
    role: str
    full_name: str
    token: Optional[str] = None

@router.post("/login")
async def login(login_data: UserLogin):
    """Authentification utilisateur"""
    user = USERS.get(login_data.username)
    
    if not user or user["password"] != login_data.password:
        raise HTTPException(status_code=401, detail="Identifiants incorrects")
    
    # Générer un token simple (en production, utiliser JWT)
    token = str(uuid.uuid4())
    
    return User(
        username=user["username"],
        role=user["role"],
        full_name=user["full_name"],
        token=token
    )

@router.get("/me")
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Récupérer l'utilisateur courant"""
    # Simulation de vérification de token
    token = credentials.credentials
    
    # Pour la simulation, accepter n'importe quel token
    return {
        "username": "operator",
        "role": "operator",
        "full_name": "Opérateur Sira Tanga",
        "authenticated": True
    }
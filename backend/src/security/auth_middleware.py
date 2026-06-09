from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
import jwt
from datetime import datetime
from src.security.jwt_utils import SECRET_KEY, ALGORITHM
from src.database.repositories.user_repo_sql import user_repo
from src.database.sql_database import SessionLocal

security = HTTPBearer()


async def get_current_user(token=Depends(security)):
    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")

    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(401, "Invalid token")

    # DB fetch
    db = SessionLocal()
    try:
        user = await user_repo.get(db, user_id)
    finally:
        await db.close()

    if not user:
        raise HTTPException(401, "User not found")

    return payload
    
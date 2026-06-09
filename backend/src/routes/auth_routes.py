from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.services.auth_service import auth_service
from src.security.auth_middleware import get_current_user
from src.models.schemas import (
    SigninRequest,
    ForgotPasswordRequest,
    ChangePasswordByCodeRequest,
    UserResponse,
    AuthMeResponse
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ✅ Async DB dependency (propre)
async def get_db():
    async with SessionLocal() as db:
        yield db


# ======================================================
# ✅ SIGN IN  (used by SigninPage.tsx)
# ======================================================
@router.post("/signin")
async def signin(
    data: SigninRequest,
    db: AsyncSession = Depends(get_db)
):
    return await auth_service.signin(
        email=data.email,
        password=data.password,
        db=db
    )


# ======================================================
# ✅ FORGOT PASSWORD (send code)
# ======================================================
@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db)
):
    await auth_service.send_forgot_password_code(
        email=data.email,
        db=db
    )
    return {"message": "Code envoyé"}


# ======================================================
# ✅ CHANGE PASSWORD WITH CODE
# ======================================================
@router.post("/change-password-by-code")
async def change_password_by_code(
    data: ChangePasswordByCodeRequest,
    db: AsyncSession = Depends(get_db)
):
    await auth_service.change_password_by_code(
        email=data.email,
        code=data.code,
        new_password=data.newPassword,
        db=db
    )
    return {"message": "Mot de passe modifié"}


# ======================================================
# ✅ CURRENT USER (Redux / refresh page)
# ======================================================

@router.get("/me", response_model=AuthMeResponse)
async def me(
    payload=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_id = payload["user_id"]
    return await auth_service.get_current_user(db, user_id)

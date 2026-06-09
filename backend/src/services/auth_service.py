from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.security.hashing import verify_password, hash_password
from src.security.jwt_utils import create_access_token
from src.database.repositories.user_repo_sql import user_repo
from src.models.schemas import UserResponse


class AuthService:

    # ====================================================
    # SIGN IN
    # ====================================================
    async def signin(self, email: str, password: str, db: AsyncSession):
        user = await user_repo.get_by_email(db, email)

        if not user or not verify_password(password, user.password):
            raise HTTPException(401, "Invalid credentials")

        permissions = {
            perm.name
            for role in user.roles
            for perm in role.permissions
        }

        token = create_access_token({
            "user_id": str(user.id),
            "email": user.email,
            "permissions": list(permissions)
        })

        return {
            "token": token,
            "user": UserResponse.model_validate(user),
            "permissions": list(permissions)
        }

    # ====================================================
    # CURRENT USER
    # ====================================================
    async def get_current_user(self, db: AsyncSession, user_id: str):
        user = await user_repo.get(db, user_id)
        if not user:
            raise HTTPException(401, "Invalid token")

        permissions = {
            perm.name
            for role in user.roles
            for perm in role.permissions
        }

        return {
            "user": UserResponse.model_validate(user),
            "permissions": list(permissions)
        }

    # ====================================================
    # FORGOT PASSWORD (SEND CODE)
    # ====================================================
    async def send_forgot_password_code(self, email: str, db: AsyncSession):
        user = await user_repo.get_by_email(db, email)
        if not user:
            raise HTTPException(404, "Email not found")

        # ⛔ pour l’instant on simule
        await user_repo.set_reset_code(db, user.id, "9999")

        # plus tard : email / SMS
        return True

    # ====================================================
    # CHANGE PASSWORD BY CODE
    # ====================================================
    async def change_password_by_code(
        self,
        email: str,
        code: str,
        new_password: str,
        db: AsyncSession
    ):
        user = await user_repo.get_by_email(db, email)

        if not user or user.reset_code != code:
            raise HTTPException(400, "Invalid code")

        user.password = hash_password(new_password)
        await user_repo.clear_reset_code(db, user.id)

        return True


auth_service = AuthService()
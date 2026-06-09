from sqlalchemy import select, update, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.domain.users.user_model import User
from src.domain.roles.role_model import Role
from src.database.sql_database import new_uuid


class UserRepo:

    async def get_all(self, db: AsyncSession):
        stmt = (
            select(User)
            .options(
                selectinload(User.roles).selectinload(Role.permissions)
            )
        )
        result = await db.execute(stmt)
        return result.unique().scalars().all()

    async def get(self, db: AsyncSession, user_id):
        stmt = (
            select(User)
            .where(User.id == user_id)
            .options(
                selectinload(User.roles).selectinload(Role.permissions)
            )
        )
        result = await db.execute(stmt)
        return result.unique().scalar_one_or_none()

    async def get_by_email(self, db: AsyncSession, email: str):
        stmt = (
            select(User)
            .where(User.email == email)
            .options(
                selectinload(User.roles).selectinload(Role.permissions)
            )
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def create(self, db: AsyncSession, data: dict):
        user = User(id=new_uuid(), **data)
        db.add(user)
        await db.commit()
        await db.refresh(user)
        return user

    async def update(self, db: AsyncSession, user_id: str, data: dict):
        q = (
            update(User)
            .where(User.id == user_id)
            .values(**data)
            .execution_options(synchronize_session="fetch")
        )
        await db.execute(q)
        await db.commit()
        return await self.get(db, user_id)

    async def delete(self, db: AsyncSession, user_id: str):
        user = await self.get(db, user_id)
        if not user:
            return False

        await db.delete(user)
        await db.commit()
        return True
    async def save(self, db: AsyncSession, user: User):
        db.add(user)
        await db.commit()
        await db.refresh(user)
        return user
    
    async def set_reset_code(self, db: AsyncSession, user_id: str, code: str):
        await db.execute(
            update(User)
            .where(User.id == user_id)
            .values(reset_code=code)
        )
        await db.commit()

    async def clear_reset_code(self, db: AsyncSession, user_id: str):
        await db.execute(
            update(User)
            .where(User.id == user_id)
            .values(reset_code=None)
        )
        await db.commit()


user_repo = UserRepo()
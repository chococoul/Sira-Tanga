from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from src.domain.roles.role_model import Role
from src.domain.rbac.relationships import UserRoles, RolePermissions
from src.database.sql_database import new_uuid


class RoleRepo:

    async def get_all(self, db: AsyncSession):
        result = await db.execute(select(Role))
        return result.scalars().all()

    async def get(self, db: AsyncSession, role_id: str):
        result = await db.execute(
            select(Role).where(Role.id == role_id)
        )
        return result.scalar_one_or_none()
    async def create(self, db, data):
        data = data.copy()

        # ✅ ON SUPPRIME permissions AVANT la création ORM
        data.pop("permissions", None)

        role = Role(id=new_uuid(), **data)
        db.add(role)
        await db.commit()
        await db.refresh(role)
        return role
    

    async def delete(self, db: AsyncSession, role_id: str):
        role = await self.get(db, role_id)
        if not role:
            return False

        await db.delete(role)
        await db.commit()
        return True

    async def assign_roles_to_user(self, db: AsyncSession, user_id: str, role_ids: list[str]):
        # Delete existing assignments
        await db.execute(
            UserRoles.delete().where(UserRoles.c.user_id == user_id)
        )

        # Insert new roles
        for r_id in role_ids:
            await db.execute(
                UserRoles.insert().values(user_id=user_id, role_id=r_id)
            )

        await db.commit()


role_repo = RoleRepo()
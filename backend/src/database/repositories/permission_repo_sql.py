from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.domain.rbac.permission_model import Permission
from src.domain.roles.role_model import Role
from src.domain.rbac.relationships import RolePermissions
from src.database.sql_database import new_uuid


class PermissionRepo:

    async def get_all(self, db: AsyncSession):
        result = await db.execute(select(Permission))
        return result.scalars().all()

    async def create(self, db: AsyncSession, data: dict):
        perm = Permission(id=new_uuid(), **data)
        db.add(perm)
        await db.commit()
        await db.refresh(perm)
        return perm

    async def assign_permissions_to_role(
        self,
        db: AsyncSession,
        role_id: str,
        permission_ids: list[str]
    ):
        # Supprimer les permissions existantes
        await db.execute(
            RolePermissions.delete().where(
                RolePermissions.c.role_id == role_id
            )
        )

        # Ajouter les nouvelles permissions
        for p_id in permission_ids:
            await db.execute(
                RolePermissions.insert().values(
                    role_id=role_id,
                    permission_id=p_id,
                )
            )

        await db.commit()

    async def add_permissions(self, db: AsyncSession, items: list[dict]):
        """
        items = [{ "roleName": "...", "permissionName": "..." }]
        """
        for item in items:
            role = (
                await db.execute(
                    select(Role).where(Role.name == item["roleName"])
                )
            ).scalar_one()

            permission = (
                await db.execute(
                    select(Permission).where(
                        Permission.name == item["permissionName"]
                    )
                )
            ).scalar_one()

            await db.execute(
                RolePermissions.insert().values(
                    role_id=role.id,
                    permission_id=permission.id
                )
            )

        await db.commit()
        return {"added": len(items)}

    async def remove_permissions(self, db: AsyncSession, items: list[dict]):
        for item in items:
            role = (
                await db.execute(
                    select(Role).where(Role.name == item["roleName"])
                )
            ).scalar_one()

            permission = (
                await db.execute(
                    select(Permission).where(
                        Permission.name == item["permissionName"]
                    )
                )
            ).scalar_one()

            await db.execute(
                RolePermissions.delete().where(
                    (RolePermissions.c.role_id == role.id) &
                    (RolePermissions.c.permission_id == permission.id)
                )
            )

        await db.commit()
        return {"removed": len(items)}


permission_repo = PermissionRepo()
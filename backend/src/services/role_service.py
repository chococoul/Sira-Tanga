from src.database.repositories.role_repo_sql import role_repo
from src.database.repositories.permission_repo_sql import permission_repo

class RoleService:

    async def get_all(self, db):
        return await role_repo.get_all(db)

    async def create(self, db, data):
        role = await role_repo.create(db, data)

        # assign permissions if provided
        perm_ids = data.get("permissions", [])
        if perm_ids:
            await permission_repo.assign_permissions_to_role(db, role.id, perm_ids)

        return role

    async def delete(self, db, role_id):
        return await role_repo.delete(db, role_id)

    async def add_permissions(self, db, items):
        return await permission_repo.add_permissions(db, items)

    async def remove_permissions(self, db, items):
        return await permission_repo.remove_permissions(db, items)

role_service = RoleService()
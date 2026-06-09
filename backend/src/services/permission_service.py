from src.database.repositories.permission_repo_sql import permission_repo

class PermissionService:

    async def get_all(self, db):
        return await permission_repo.get_all(db)

    async def create(self, db, data):
        return await permission_repo.create(db, data)

permission_service = PermissionService()
from src.database.repositories.user_repo_sql import user_repo
from src.database.repositories.role_repo_sql import role_repo
from src.security.hashing import hash_password


class UserService:

    async def get_all(self, db):
        return await user_repo.get_all(db)

    async def get(self, db, user_id):
        return await user_repo.get(db, user_id)

    async def create(self, db, data: dict):
        """
        data (frontend):
        {
            firstName,
            lastName,
            email,
            phoneNumber1,
            address,
            password,
            roles
        }
        """

        # ✅ Mapping frontend (camelCase) -> DB (snake_case)
        db_data = {
            "first_name": data["firstName"],
            "last_name": data["lastName"],
            "email": data["email"],
            "phone_number1": data.get("phoneNumber1"),
            "address": data.get("address"),
            "password": hash_password(data["password"]),
        }

        # ✅ Create user
        new_user = await user_repo.create(db, db_data)

        # ✅ Assign roles if provided
        role_ids = data.get("roles", [])
        if role_ids:
            await role_repo.assign_roles_to_user(db, new_user.id, role_ids)

        return new_user

    async def update(self, db, user_id: str, data: dict):
        """
        data may contain any subset of user fields + optional roles
        """

        role_ids = data.pop("roles", None)

        # ✅ Partial update mapping
        db_data = {}

        if "firstName" in data:
            db_data["first_name"] = data["firstName"]

        if "lastName" in data:
            db_data["last_name"] = data["lastName"]

        if "email" in data:
            db_data["email"] = data["email"]

        if "phoneNumber1" in data:
            db_data["phone_number1"] = data["phoneNumber1"]

        if "address" in data:
            db_data["address"] = data["address"]

        if "password" in data:
            db_data["password"] = hash_password(data["password"])

        # ✅ Update user
        updated_user = await user_repo.update(db, user_id, db_data)

        # ✅ Update roles if provided
        if role_ids is not None:
            await role_repo.assign_roles_to_user(db, user_id, role_ids)

        return updated_user

    async def delete(self, db, user_id):
        return await user_repo.delete(db, user_id)


user_service = UserService()
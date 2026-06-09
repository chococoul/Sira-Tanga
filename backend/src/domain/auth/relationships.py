from sqlalchemy import Table, Column, ForeignKey
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from src.database.sql_database import Base

UserRoles = Table(
    "UserRoles",
    Base.metadata,
    Column("user_id", UNIQUEIDENTIFIER, ForeignKey("Users.id")),
    Column("role_id", UNIQUEIDENTIFIER, ForeignKey("Roles.id"))
)

RolePermissions = Table(
    "RolePermissions",
    Base.metadata,
    Column("role_id", UNIQUEIDENTIFIER, ForeignKey("Roles.id")),
    Column("permission_id", UNIQUEIDENTIFIER, ForeignKey("Permissions.id"))
)
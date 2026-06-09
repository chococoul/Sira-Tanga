from sqlalchemy import Table, Column, ForeignKey
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from src.database.sql_database import Base

UserRoles = Table(
    "UserRoles",
    Base.metadata,
    Column(
        "user_id",
        UNIQUEIDENTIFIER,
        ForeignKey("Users.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "role_id",
        UNIQUEIDENTIFIER,
        ForeignKey("Roles.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

RolePermissions = Table(
    "RolePermissions",
    Base.metadata,
    Column(
        "role_id",
        UNIQUEIDENTIFIER,
        ForeignKey("Roles.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "permission_id",
        UNIQUEIDENTIFIER,
        ForeignKey("Permissions.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

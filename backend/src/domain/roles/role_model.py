from sqlalchemy import Column, String
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER

from src.database.sql_database import Base   # ✅ OBLIGATOIRE
from src.domain.rbac.relationships import UserRoles, RolePermissions

class Role(Base):
    __tablename__ = "Roles"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, index=True)
    name = Column(String(255), unique=True)

    users = relationship(
        "User",
        secondary=UserRoles,
        back_populates="roles",
        lazy="raise",
    )

    permissions = relationship(
        "Permission",
        secondary=RolePermissions,
        back_populates="roles",
        lazy="raise",
    )
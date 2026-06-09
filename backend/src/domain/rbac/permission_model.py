from sqlalchemy import Column, String, Integer  # ✅ ADD INTEGER
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from src.database.sql_database import Base
from src.domain.rbac.relationships import RolePermissions

class Permission(Base):
    __tablename__ = "Permissions"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(String, nullable=True)
    order = Column(Integer, nullable=True)  # ✅ ADD THIS

    roles = relationship(
        "Role",
        secondary="RolePermissions",
        back_populates="permissions",
        lazy="selectin"
    )
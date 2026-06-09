from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from src.database.sql_database import Base
from sqlalchemy.sql import func
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from src.domain.rbac.relationships import UserRoles

class User(Base):
    __tablename__ = "Users"

    id = Column(UNIQUEIDENTIFIER, primary_key=True, index=True)
    first_name = Column(String(255))
    last_name = Column(String(255))
    email = Column(String(255), unique=True, index=True)
    password = Column(String(255))
    phone_number1 = Column(String(50))
    phone_number2 = Column(String(50))
    address = Column(String(255))

    roles = relationship("Role", secondary="UserRoles", lazy="raise")

    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())
    reset_code = Column(String(10), nullable=True)
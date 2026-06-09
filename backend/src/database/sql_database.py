from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
import uuid


def new_uuid() -> str:
    return str(uuid.uuid4())


DATABASE_URL = (
    "mssql+aioodbc:///?odbc_connect="
    "DRIVER=ODBC+Driver+17+for+SQL+Server;"
    "SERVER=DESKTOP-28R9SEH\\SQLEXPRESS;"
    "DATABASE=SiraTanga;"
    "Trusted_Connection=yes;"
)

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    future=True
)

SessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)

Base = declarative_base()


# ✅ DEPENDENCY FASTAPI (OBLIGATOIRE)
async def get_db():
    async with SessionLocal() as session:
        yield session
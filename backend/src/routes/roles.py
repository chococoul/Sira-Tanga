from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.sql_database import SessionLocal
from src.services.role_service import role_service

router = APIRouter(prefix="/roles", tags=["Roles"])

async def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        await db.close()


@router.get("/")
async def list_roles(db: AsyncSession = Depends(get_db)):
    return await role_service.get_all(db)


@router.post("/")
async def create_role(data: dict, db: AsyncSession = Depends(get_db)):
    return await role_service.create(db, data)


@router.delete("/{role_id}")
async def delete_role(role_id: str, db: AsyncSession = Depends(get_db)):
    deleted = await role_service.delete(db, role_id)
    if not deleted:
        raise HTTPException(404, "Role not found")
    return {"deleted": True}

@router.post("/add-permissions")
async def add_permissions(data: dict, db: AsyncSession = Depends(get_db)):
    """
    data = { items: [{ "roleName": "...", "permissionName": "..." }] }
    """
    return await role_service.add_permissions(db, data["items"])


@router.post("/remove-permissions")
async def remove_permissions(data: dict, db: AsyncSession = Depends(get_db)):
    return await role_service.remove_permissions(db, data["items"])
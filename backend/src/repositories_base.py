"""
Base repository abstraction for JSONDatabase.
This file intentionally contains ONLY the JSONRepository class
to avoid circular import issues.
"""

from typing import List, Optional, Type, TypeVar, Generic, Dict, Any
from datetime import datetime

T = TypeVar('T')  # Model type
C = TypeVar('C')  # Create type
U = TypeVar('U')  # Update type

class JSONRepository(Generic[T, C, U]):
    """Repository utilisant JSONDatabase pour les opérations CRUD."""

    def __init__(self, database, model_class: Type[T]):
        self.db = database
        self.model_class = model_class

    def create(self, data: C) -> T:
        if hasattr(data, "dict"):
            data_dict = data.dict()
        else:
            data_dict = dict(data)
        instance = self.model_class(**data_dict)
        return self.db.create(instance)

    def read(self, item_id: str) -> Optional[T]:
        return self.db.get_by_id(item_id)

    def read_all(self, limit: int = 100, skip: int = 0) -> List[T]:
        return self.db.get_all(limit=limit, skip=skip)

    def update(self, item_id: str, data: U) -> Optional[T]:
        if hasattr(data, "dict"):
            update_data = data.dict(exclude_unset=True)
        else:
            update_data = dict(data)
        return self.db.update(item_id, update_data)

    def delete(self, item_id: str) -> bool:
        return self.db.delete(item_id)

    def find(self, **filters) -> List[T]:
        return self.db.filter(**filters)

    def search(self, field: str, value: Any) -> List[T]:
        return self.db.search(field, value)

    def count(self) -> int:
        return self.db.count()

    def get_recent(self, limit: int = 10) -> List[T]:
        all_items = self.read_all()
        sorted_items = sorted(
            all_items,
            key=lambda x: getattr(x, "created_at", datetime.min),
            reverse=True,
        )
        return sorted_items[:limit]

    def exists(self, item_id: str) -> bool:
        return self.read(item_id) is not None
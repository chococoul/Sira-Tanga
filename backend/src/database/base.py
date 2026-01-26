"""
Interfaces et classes de base pour le système de base de données.
"""
from abc import ABC, abstractmethod
from typing import Generic, TypeVar, List, Optional, Dict, Any
from datetime import datetime

T = TypeVar('T')  # Type du modèle
C = TypeVar('C')  # Type pour création
U = TypeVar('U')  # Type pour mise à jour

class Database(ABC, Generic[T]):
    """Interface de base pour une base de données."""
    
    @abstractmethod
    def create(self, item: T) -> T:
        """Crée un nouvel élément."""
        pass
    
    @abstractmethod
    def get_all(self, limit: Optional[int] = None, skip: Optional[int] = None) -> List[T]:
        """Récupère tous les éléments."""
        pass
    
    @abstractmethod
    def get_by_id(self, item_id: str) -> Optional[T]:
        """Récupère un élément par son ID."""
        pass
    
    @abstractmethod
    def update(self, item_id: str, update_data: Dict[str, Any]) -> Optional[T]:
        """Met à jour un élément."""
        pass
    
    @abstractmethod
    def delete(self, item_id: str) -> bool:
        """Supprime un élément."""
        pass
    
    @abstractmethod
    def count(self) -> int:
        """Compte le nombre d'éléments."""
        pass
    
    @abstractmethod
    def search(self, field: str, value: Any) -> List[T]:
        """Recherche par champ."""
        pass
    
    @abstractmethod
    def filter(self, **kwargs) -> List[T]:
        """Filtre par plusieurs critères."""
        pass


class CRUDRepository(ABC, Generic[T, C, U]):
    """Pattern Repository pour les opérations CRUD."""
    
    @abstractmethod
    def create(self, data: C) -> T:
        """Crée une nouvelle entrée."""
        pass
    
    @abstractmethod
    def read(self, item_id: str) -> Optional[T]:
        """Lit une entrée par ID."""
        pass
    
    @abstractmethod
    def read_all(self, limit: int = 100, skip: int = 0) -> List[T]:
        """Lit toutes les entrées."""
        pass
    
    @abstractmethod
    def update(self, item_id: str, data: U) -> Optional[T]:
        """Met à jour une entrée."""
        pass
    
    @abstractmethod
    def delete(self, item_id: str) -> bool:
        """Supprime une entrée."""
        pass
    
    @abstractmethod
    def find(self, **filters) -> List[T]:
        """Trouve des entrées selon des filtres."""
        pass
    
    @abstractmethod
    def count(self) -> int:
        """Compte le nombre total d'entrées."""
        pass


class BaseModelMixin:
    """Mixin avec des champs communs à tous les modèles."""
    
    id: str
    created_at: datetime
    updated_at: datetime
    
    def dict(self, **kwargs):
        """Override pour inclure tous les champs par défaut."""
        return super().dict(**kwargs)
"""
Base de données JSON pour le projet Sira Tanga.
Persiste les données des robots, missions et alertes dans des fichiers JSON.
"""
"""
Base de données JSON pour le projet Sira Tanga.
"""
import json
import os
from typing import Dict, List, Any, Optional, TypeVar, Generic, Type
from datetime import datetime, date
from pathlib import Path
import uuid

# Supprimez les imports de schemas
# from ..models.schemas import (
#     Robot, RobotCreate, RobotUpdate,
#     Mission, MissionCreate, 
#     Alert, AlertCreate,
#     RobotEnriched, MissionEnriched, AlertEnriched
# )

T = TypeVar('T')

class JSONDatabase(Generic[T]):
    """Classe générique pour gérer la persistance JSON."""
    
    def _to_dict(self, item):
        if hasattr(item, "dict"):
            return item.dict()
        elif isinstance(item, dict):
            return item
        else:
            raise TypeError(f"Impossible de convertir en dict: {type(item)}")


    def __init__(self, collection_name: str, schema_class: Type[T]):
        self.collection_name = collection_name
        self.schema_class = schema_class
        self.db_path = Path("data")
        self.db_path.mkdir(exist_ok=True)
        
        self.file_path = self.db_path / f"{collection_name}.json"
        self._ensure_file_exists()
    
    def _ensure_file_exists(self):
        """Crée le fichier JSON s'il n'existe pas."""
        if not self.file_path.exists():
            with open(self.file_path, 'w', encoding='utf-8') as f:
                json.dump([], f, ensure_ascii=False, indent=2)
    
    def _read_data(self) -> List[Dict[str, Any]]:
        """Lit toutes les données du fichier JSON."""
        try:
            with open(self.file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            return []
    
    def _write_data(self, data: List[Dict[str, Any]]):
        """Écrit les données dans le fichier JSON."""
        with open(self.file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2, default=self._json_serializer)
    
    def _json_serializer(self, obj):
        """Sérialiseur personnalisé pour les objets datetime."""
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        raise TypeError(f"Type {type(obj)} non sérialisable")
    
    def generate_id(self) -> str:
        """Génère un ID unique pour la collection."""
        return f"{self.collection_name}_{uuid.uuid4().hex[:8]}"
    
    # ============ CRUD OPERATIONS ============
    
    def create(self, item: T) -> T:
        """Crée un nouvel élément dans la base de données."""
        data = self._read_data()
        
        # Convertir en dict
        # item_dict = item.dict() if hasattr(item, 'dict') else dict(item)
        item_dict = self._to_dict(item)

        
        # Générer un ID si non présent
        if 'id' not in item_dict or not item_dict['id']:
            item_dict['id'] = self.generate_id()
        
        # Ajouter les timestamps
        now = datetime.utcnow().isoformat()
        item_dict.setdefault('created_at', now)
        item_dict.setdefault('updated_at', now)
        
        data.append(item_dict)
        self._write_data(data)
        
        # Retourner l'objet créé avec le bon type
        return self.schema_class(**item_dict)
    
    def get_all(self, limit: Optional[int] = None, skip: Optional[int] = None) -> List[T]:
        """Récupère tous les éléments."""
        data = self._read_data()
        
        # Pagination
        if skip is not None:
            data = data[skip:]
        if limit is not None:
            data = data[:limit]
        
        # Convertir en objets Pydantic
        return [self.schema_class(**item) for item in data]
    
    def get_by_id(self, item_id: str) -> Optional[T]:
        """Récupère un élément par son ID."""
        data = self._read_data()
        
        for item in data:
            if item.get('id') == item_id:
                return self.schema_class(**item)
        
        return None
    
    def update(self, item_id: str, update_data: Dict[str, Any]) -> Optional[T]:
        """Met à jour un élément."""
        data = self._read_data()
        
        for i, item in enumerate(data):
            if item.get('id') == item_id:
                # Mettre à jour les champs
                # for key, value in update_data.items():
                #     if value is not None:
                #         item[key] = value
                update_dict = self._to_dict(update_data)
                for key, value in update_dict.items():
                    if value is not None:
                        item[key] = value

                
                # Mettre à jour le timestamp
                item['updated_at'] = datetime.utcnow().isoformat()
                
                self._write_data(data)
                return self.schema_class(**item)
        
        return None
    
    def delete(self, item_id: str) -> bool:
        """Supprime un élément."""
        data = self._read_data()
        
        for i, item in enumerate(data):
            if item.get('id') == item_id:
                del data[i]
                self._write_data(data)
                return True
        
        return False
    
    def count(self) -> int:
        """Compte le nombre d'éléments."""
        return len(self._read_data())
    
    def search(self, field: str, value: Any) -> List[T]:
        """Recherche des éléments par champ."""
        data = self._read_data()
        results = []
        
        for item in data:
            if item.get(field) == value:
                results.append(self.schema_class(**item))
        
        return results
    
    def filter(self, **kwargs) -> List[T]:
        """Filtre les éléments selon plusieurs critères."""
        data = self._read_data()
        results = []
        
        for item in data:
            match = True
            for key, value in kwargs.items():
                if item.get(key) != value:
                    match = False
                    break
            
            if match:
                results.append(self.schema_class(**item))
        
        return results

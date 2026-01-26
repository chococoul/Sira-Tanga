# backend/src/routes/debug.py
from fastapi import APIRouter, HTTPException
from typing import Dict, Any
import traceback
import json
import os

router = APIRouter()

@router.get("/debug/repository")
async def debug_repository():
    """Déboguer le repository des robots."""
    try:
        from src.database import get_database
        
        robots_repo = get_database("robots_repo")
        
        result = {
            "repository_exists": robots_repo is not None,
            "repository_type": str(type(robots_repo)) if robots_repo else "None",
            "repository_methods": [],
            "error": None
        }
        
        if robots_repo:
            # Vérifier les méthodes disponibles
            methods = [method for method in dir(robots_repo) if not method.startswith('_')]
            result["repository_methods"] = methods
            
            # Tester la méthode read_all
            try:
                if hasattr(robots_repo, 'read_all'):
                    db_robots = robots_repo.read_all()
                    result["read_all_result_type"] = str(type(db_robots))
                    result["read_all_result_length"] = len(db_robots) if isinstance(db_robots, list) else "N/A"
                    result["read_all_is_callable"] = callable(db_robots)
                    result["read_all_has_parentheses"] = "Oui" if not callable(db_robots) else "Non"
                else:
                    result["read_all_exists"] = False
            except Exception as e:
                result["read_all_error"] = str(e)
                result["read_all_error_type"] = type(e).__name__
        
        # Vérifier le fichier de données
        file_paths = [
            "data/robots.json",
            "./data/robots.json",
            "../data/robots.json"
        ]
        
        for path in file_paths:
            if os.path.exists(path):
                result["data_file"] = path
                result["data_file_exists"] = True
                try:
                    with open(path, 'r') as f:
                        data = json.load(f)
                    result["data_file_content_type"] = str(type(data))
                    result["data_file_content_length"] = len(data) if isinstance(data, (list, dict)) else "N/A"
                    break
                except Exception as e:
                    result["data_file_error"] = str(e)
                break
        else:
            result["data_file"] = "Non trouvé"
            result["data_file_exists"] = False
        
        return result
        
    except Exception as e:
        return {
            "error": str(e),
            "error_type": type(e).__name__,
            "traceback": traceback.format_exc()
        }
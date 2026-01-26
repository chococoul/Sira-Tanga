"""
Test routes for debugging.
"""
from fastapi import APIRouter, HTTPException
from src.database import get_database

router = APIRouter()

@router.get("/test/db")
async def test_database():
    """Test database connection"""
    try:
        print("🔍 Testing database...")
        
        # Test getting repositories
        robots_repo = get_database("robots_repo")
        missions_repo = get_database("missions_repo")
        alerts_repo = get_database("alerts_repo")
        
        result = {
            "robots_repo_exists": robots_repo is not None,
            "missions_repo_exists": missions_repo is not None,
            "alerts_repo_exists": alerts_repo is not None,
            "robots_repo_type": str(type(robots_repo)) if robots_repo else None,
            "robots_repo_methods": dir(robots_repo) if robots_repo else None
        }
        
        # Try to get robots if repo exists
        if robots_repo:
            try:
                if hasattr(robots_repo, 'get_all'):
                    robots = robots_repo.get_all()
                    result["robots_count"] = len(robots) if robots else 0
                elif hasattr(robots_repo, 'read_all'):
                    robots = robots_repo.read_all()
                    result["robots_count"] = len(robots) if robots else 0
                else:
                    result["robots_count"] = "unknown"
            except Exception as e:
                result["robots_error"] = str(e)
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Test error: {str(e)}")

@router.get("/test/simple")
async def test_simple():
    """Simple test without database"""
    return {
        "message": "API is working",
        "robots": [
            {"id": "1", "name": "Test Robot 1"},
            {"id": "2", "name": "Test Robot 2"}
        ]
    }
import sys
import os
import traceback

# Add src to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

print("🔍 Debugging database imports...")

try:
    # Test 1: Import models
    print("\n1. Testing model imports...")
    from src.database.models import RobotDB, MissionDB, AlertDB
    print("   ✅ Models imported successfully")
    
    # Test 2: Import JSONDatabase
    print("\n2. Testing JSONDatabase import...")
    from src.database.json_db import JSONDatabase
    print("   ✅ JSONDatabase imported successfully")
    
    # Test 3: Import repository
    print("\n3. Testing repository import...")
    from src.database.repository import JSONRepository
    print("   ✅ JSONRepository imported successfully")
    
    # Test 4: Import demo_data
    print("\n4. Testing demo_data import...")
    from src.database.demo_data import populate_demo_data
    print("   ✅ demo_data imported successfully")
    
    # Test 5: Test database creation
    print("\n5. Testing database creation...")
    robots_db = JSONDatabase("robots", RobotDB)
    print("   ✅ Robot database created")
    
    # Test 6: Test repository creation
    print("\n6. Testing repository creation...")
    repo = JSONRepository(robots_db, RobotDB)
    print("   ✅ Repository created")
    
    print("\n🎉 All imports successful!")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    traceback.print_exc()
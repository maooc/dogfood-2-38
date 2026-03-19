import sys
sys.path.insert(0, '.')

print("=" * 50)
print("Verifying Backend Setup")
print("=" * 50)

# Test 1: Check if all imports work
print("\n[Test 1] Checking imports...")
try:
    from fastapi import FastAPI
    from sqlalchemy import create_engine
    print("  ✅ Core imports OK")
except ImportError as e:
    print(f"  ❌ Import error: {e}")
    sys.exit(1)

# Test 2: Import app
print("\n[Test 2] Importing app...")
try:
    from app.main import app
    print(f"  ✅ App imported successfully with {len(app.routes)} routes")
except Exception as e:
    print(f"  ❌ Error importing app: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# Test 3: Check database connection
print("\n[Test 3] Checking database...")
try:
    from app.db.database import engine, Base
    from sqlalchemy import text
    
    # Try to connect
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        print("  ✅ Database connection OK")
    
    # List tables
    from sqlalchemy import inspect
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"  ✅ Tables in database: {tables}")
    
except Exception as e:
    print(f"  ❌ Database error: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "=" * 50)
print("Backend verification completed!")
print("=" * 50)

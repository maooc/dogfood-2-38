import sys
sys.path.insert(0, '.')

print("Testing backend imports...")

try:
    from app.main import app
    print(f"SUCCESS: App has {len(app.routes)} routes")
    
    # Print some route info
    for route in app.routes[:5]:
        print(f"  - {route.path}")
        
except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()

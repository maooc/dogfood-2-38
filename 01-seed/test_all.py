import sys
sys.path.insert(0, 'backend')

print("=" * 50)
print("Testing Backend Imports")
print("=" * 50)

try:
    print('\nStep 1: Testing database...')
    from app.db.database import Base, engine
    print('  - OK')

    print('Step 2: Testing models...')
    from app.models.user import User
    from app.models.article import Article
    from app.models.category import Category
    from app.models.tag import Tag
    from app.models.comment import Comment
    print('  - OK')

    print('Step 3: Testing schemas...')
    from app.schemas.user import UserCreate
    from app.schemas.article import ArticleCreate
    from app.schemas.category import CategoryCreate
    from app.schemas.tag import TagCreate
    from app.schemas.comment import CommentCreate
    print('  - OK')

    print('Step 4: Testing routers...')
    from app.routers import user, article, category, tag, comment
    print('  - OK')

    print('Step 5: Testing main app...')
    from app.main import app
    print(f'  - OK, {len(app.routes)} routes')

    print('\n✅ All imports passed!')
    print('\nStarting server on http://localhost:8000...')
    
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
    
except Exception as e:
    print(f'\n❌ Error: {e}')
    import traceback
    traceback.print_exc()
    sys.exit(1)

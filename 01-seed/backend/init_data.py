import sys
sys.path.insert(0, '.')

from app.db.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.category import Category
from app.models.tag import Tag
from app.models.article import Article
from app.core.security import get_password_hash
from datetime import datetime

# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Create admin user
admin = db.query(User).filter(User.username == 'admin').first()
if not admin:
    admin = User(
        username='admin',
        email='admin@example.com',
        hashed_password=get_password_hash('admin123'),
        is_admin=True,
        is_active=True,
        created_at=datetime.utcnow()
    )
    db.add(admin)
    db.commit()
    print('Created admin user')

# Create test categories
categories = [
    {'name': '技术', 'slug': 'tech'},
    {'name': '生活', 'slug': 'life'},
    {'name': '教程', 'slug': 'tutorial'},
    {'name': '新闻', 'slug': 'news'}
]
for cat in categories:
    exists = db.query(Category).filter(Category.name == cat['name']).first()
    if not exists:
        new_cat = Category(
            name=cat['name'],
            slug=cat['slug'],
            description=f'{cat["name"]}相关文章'
        )
        db.add(new_cat)
db.commit()
print('Created categories')

# Create test tags
tags = ['Python', 'FastAPI', 'React', 'JavaScript', '教程']
for tag_name in tags:
    tag = db.query(Tag).filter(Tag.name == tag_name).first()
    if not tag:
        tag = Tag(name=tag_name, slug=tag_name.lower())
        db.add(tag)
db.commit()
print('Created tags')

# Create test articles
cats = db.query(Category).all()
tags = db.query(Tag).all()

for i in range(5):
    article = db.query(Article).filter(Article.title == f'测试文章 {i+1}').first()
    if not article:
        article = Article(
            title=f'测试文章 {i+1}',
            content=f'这是测试文章的内容，包含一些关于技术和编程的内容。\n\n这是第二段内容，主要介绍如何使用FastAPI和React构建全栈应用。',
            summary=f'这是测试文章{i+1}的摘要，简要介绍了文章的主要内容。',
            author_id=admin.id,
            category_id=cats[i % len(cats)].id,
            is_published=True,
            views=i * 10,
            created_at=datetime.utcnow()
        )
        article.tags.append(tags[i % len(tags)])
        db.add(article)
db.commit()
print('Created test articles')

print('\n✅ 测试数据初始化完成！')
print('   - 管理员账号: admin / admin123')
print(f'   - 分类数量: {len(cats)}')
print(f'   - 标签数量: {len(tags)}')
print(f'   - 文章数量: {db.query(Article).count()}')

db.close()

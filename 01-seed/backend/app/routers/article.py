from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from typing import List, Optional
from datetime import datetime
from app.db.database import get_db
from app.models.article import Article
from app.models.category import Category
from app.models.tag import Tag
from app.models.comment import Comment
from app.schemas.article import Article as ArticleSchema, ArticleCreate, ArticleUpdate, ArticleList
from app.core.deps import get_current_active_user, get_current_admin_user

router = APIRouter()

@router.get("/", response_model=dict)
def get_articles(
    skip: int = 0,
    limit: int = 10,
    keyword: Optional[str] = Query(None),
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    is_published: bool = True,
    db: Session = Depends(get_db)
):
    query = db.query(Article)
    if is_published:
        query = query.filter(Article.is_published == True)
    if keyword:
        query = query.filter(
            or_(Article.title.contains(keyword), Article.content.contains(keyword))
        )
    if category_id:
        query = query.filter(Article.category_id == category_id)
    if tag_id:
        query = query.join(Article.tags).filter(Tag.id == tag_id)
    
    total = query.count()
    articles = query.order_by(Article.created_at.desc()).offset(skip).limit(limit).all()
    
    # Convert to dict manually to avoid serialization issues
    items = []
    for article in articles:
        item = {
            "id": article.id,
            "title": article.title,
            "slug": article.slug,
            "summary": article.summary,
            "content": article.content,
            "cover_image": article.cover_image,
            "is_published": article.is_published,
            "views": article.views,
            "created_at": article.created_at,
            "updated_at": article.updated_at,
            "published_at": article.published_at,
        }
        if article.author:
            item["author"] = {
                "id": article.author.id,
                "username": article.author.username,
                "email": article.author.email,
                "avatar": article.author.avatar
            }
        if article.category:
            item["category"] = {
                "id": article.category.id,
                "name": article.category.name,
                "slug": article.category.slug
            }
        item["tags"] = [
            {"id": tag.id, "name": tag.name, "slug": tag.slug}
            for tag in article.tags
        ]
        items.append(item)
    
    return {
        "total": total,
        "items": items,
        "page": skip // limit + 1,
        "pages": (total + limit - 1) // limit
    }

@router.get("/{article_id}", response_model=ArticleSchema)
def get_article(article_id: int, db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    article.views += 1
    db.commit()
    return article

@router.post("/", response_model=ArticleSchema, status_code=status.HTTP_201_CREATED)
def create_article(
    article_in: ArticleCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    if article_in.category_id:
        category = db.query(Category).filter(Category.id == article_in.category_id).first()
        if not category:
            raise HTTPException(status_code=404, detail="分类不存在")
    
    article = Article(
        **article_in.dict(exclude={"tag_ids"}),
        author_id=current_user.id
    )
    
    if article_in.tag_ids:
        tags = db.query(Tag).filter(Tag.id.in_(article_in.tag_ids)).all()
        article.tags = tags
    
    if article_in.is_published:
        article.published_at = datetime.utcnow()
    
    db.add(article)
    db.commit()
    db.refresh(article)
    return article

@router.put("/{article_id}", response_model=ArticleSchema)
def update_article(
    article_id: int,
    article_in: ArticleUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    
    if article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权修改")
    
    if article_in.category_id:
        category = db.query(Category).filter(Category.id == article_in.category_id).first()
        if not category:
            raise HTTPException(status_code=404, detail="分类不存在")
    
    update_data = article_in.dict(exclude_unset=True)
    if "tag_ids" in update_data:
        if update_data["tag_ids"]:
            tags = db.query(Tag).filter(Tag.id.in_(update_data["tag_ids"])).all()
            article.tags = tags
        del update_data["tag_ids"]
    
    if "is_published" in update_data and update_data["is_published"] and not article.published_at:
        article.published_at = datetime.utcnow()
    
    for field, value in update_data.items():
        setattr(article, field, value)
    
    db.commit()
    db.refresh(article)
    return article

@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    
    if article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权删除")
    
    db.delete(article)
    db.commit()

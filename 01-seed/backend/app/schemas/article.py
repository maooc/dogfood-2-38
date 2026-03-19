from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.user import User
from app.schemas.category import Category
from app.schemas.tag import Tag

class ArticleBase(BaseModel):
    title: str
    slug: Optional[str] = None
    summary: Optional[str] = None
    content: str
    cover_image: Optional[str] = None
    is_published: Optional[bool] = False
    category_id: Optional[int] = None
    tag_ids: Optional[List[int]] = None

class ArticleCreate(ArticleBase):
    title: str
    content: str

class ArticleUpdate(ArticleBase):
    title: Optional[str] = None
    content: Optional[str] = None

class ArticleInDBBase(ArticleBase):
    id: int
    views: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None
    author: User
    category: Optional[Category] = None
    tags: List[Tag] = []

    class Config:
        from_attributes = True

class ArticleList(ArticleInDBBase):
    comment_count: int = 0

class Article(ArticleInDBBase):
    pass

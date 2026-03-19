from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.user import User

class CommentBase(BaseModel):
    content: str
    parent_id: Optional[int] = None

class CommentCreate(CommentBase):
    content: str

class CommentInDBBase(CommentBase):
    id: int
    created_at: datetime
    is_approved: bool
    user: User
    reply_count: int = 0

    class Config:
        from_attributes = True

class Comment(CommentInDBBase):
    pass

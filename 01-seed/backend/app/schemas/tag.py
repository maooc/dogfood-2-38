from pydantic import BaseModel
from datetime import datetime

class TagBase(BaseModel):
    name: str
    slug: str

class TagCreate(TagBase):
    pass

class TagInDBBase(TagBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class Tag(TagInDBBase):
    article_count: int = 0

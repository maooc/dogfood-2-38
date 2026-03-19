from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.comment import Comment
from app.models.article import Article
from app.schemas.comment import Comment as CommentSchema, CommentCreate
from app.core.deps import get_current_active_user, get_current_admin_user

router = APIRouter()

@router.get("/article/{article_id}", response_model=List[CommentSchema])
def get_comments_by_article(
    article_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    comments = db.query(Comment)\
        .filter(Comment.article_id == article_id, Comment.parent_id == None, Comment.is_approved == True)\
        .order_by(Comment.created_at.desc())\
        .offset(skip).limit(limit).all()
    return comments

@router.post("/", response_model=CommentSchema, status_code=status.HTTP_201_CREATED)
def create_comment(
    comment_in: CommentCreate,
    article_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    
    if comment_in.parent_id:
        parent_comment = db.query(Comment).filter(Comment.id == comment_in.parent_id).first()
        if not parent_comment:
            raise HTTPException(status_code=404, detail="父评论不存在")
    
    comment = Comment(
        **comment_in.dict(),
        user_id=current_user.id,
        article_id=article_id
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

@router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    
    if comment.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权删除")
    
    db.delete(comment)
    db.commit()

@router.get("/", response_model=List[CommentSchema])
def get_all_comments(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    comments = db.query(Comment)\
        .order_by(Comment.created_at.desc())\
        .offset(skip).limit(limit).all()
    return comments

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import Base, engine
from app.routers import user, article, category, tag, comment

# 创建数据库表
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="博客内容管理系统 API", 
    version="1.0.0"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(user.router, prefix="/api/users", tags=["用户"])
app.include_router(article.router, prefix="/api/articles", tags=["文章"])
app.include_router(category.router, prefix="/api/categories", tags=["分类"])
app.include_router(tag.router, prefix="/api/tags", tags=["标签"])
app.include_router(comment.router, prefix="/api/comments", tags=["评论"])

@app.get("/", tags=["根路径"])
def root():
    return {"message": "欢迎使用博客内容管理系统 API"}

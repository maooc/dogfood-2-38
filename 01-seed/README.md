# 博客内容管理系统

一个完整的全栈博客内容管理系统，使用 Python + FastAPI 后端和 React + Vite 前端。

## 技术栈

### 后端
- Python 3.11
- FastAPI
- SQLAlchemy
- Pydantic
- SQLite (可切换至 PostgreSQL)
- JWT 认证
- Uvicorn

### 前端
- React 18
- Vite
- React Router
- Axios
- Tailwind CSS 4.0

## 项目结构

```
.
├── backend/                 # 后端目录
│   ├── app/
│   │   ├── core/        # 核心配置（安全、配置、依赖）
│   │   ├── db/           # 数据库配置
│   │   ├── models/       # 数据库模型
│   │   ├── routers/      # API 路由
│   │   ├── schemas/     # Pydantic 数据结构
│   │   └── main.py     # 应用入口
│   ├── .env             # 环境变量
│   ├── requirements.txt # Python 依赖
│   └── run.py         # 启动脚本
│   └── blog.db         # SQLite 数据库文件（运行后自动生成）
├── src/                  # 前端源码
│   ├── api/            # API 请求封装
│   ├── components/     # 通用组件
│   ├── context/        # React Context
│   ├── layouts/        # 布局组件
│   ├── pages/          # 页面组件
│   │   └── admin/    # 管理后台页面
│   ├── router/         # 路由配置
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 快速开始

### 后端启动

1. 进入后端目录并安装依赖：
```bash
cd backend
pip install -r requirements.txt
```

2. 启动后端服务：
```bash
python run.py
```

后端服务将在 http://localhost:8000 启动

3. 访问 API 文档：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 前端启动

1. 安装前端依赖（在根目录）：
```bash
npm install
```

2. 启动前端开发服务器：
```bash
npm run dev
```

前端服务将在 http://localhost:5173 启动

### 生产环境构建

```bash
npm run build
```

## 功能模块

### 用户模块
- 用户注册
- 用户登录（JWT 认证）
- 获取当前用户信息

### 文章模块
- 创建文章
- 编辑文章
- 删除文章
- 发布/草稿状态
- 文章详情查询
- 分页文章列表
- 关键词搜索
- 分类筛选
- 标签筛选

### 分类模块
- 创建分类
- 编辑分类
- 删除分类
- 分类列表查询

### 标签模块
- 创建标签
- 删除标签
- 标签列表查询

### 评论模块
- 发表评论
- 删除评论
- 评论列表查询

## 页面说明

### 公开页面
- **首页**：文章列表展示，支持分页、搜索、分类筛选
- **文章详情页**：展示文章内容和评论区
- **分类页**：按分类浏览文章
- **登录页**：用户登录
- **注册页**：新用户注册

### 需登录页面
- **个人中心**：查看个人信息和发布的文章
- **管理后台**：（需管理员权限）
  - 文章管理：创建、编辑、删除文章
  - 分类管理：创建、编辑、删除分类
  - 标签管理：创建、删除标签
  - 评论管理：查看和删除评论

## API 接口说明

### 用户接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|--------|
| POST | /api/users/register | 用户注册 | 公开 |
| POST | /api/users/login | 用户登录 | 公开 |
| GET | /api/users/me | 获取当前用户信息 | 需登录 |

### 文章接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|--------|
| GET | /api/articles | 获取文章列表（支持分页、搜索、筛选） | 公开 |
| GET | /api/articles/:id | 获取文章详情 | 公开 |
| POST | /api/articles | 创建文章 | 需登录 |
| PUT | /api/articles/:id | 编辑文章 | 需登录（作者/管理员 |
| DELETE | /api/articles/:id | 删除文章 | 需登录（作者/管理员 |

### 分类接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|--------|
| GET | /api/categories | 获取分类列表 | 公开 |
| GET | /api/categories/:id | 获取分类详情 | 公开 |
| POST | /api/categories | 创建分类 | 需管理员 |
| PUT | /api/categories/:id | 编辑分类 | 需管理员 |
| DELETE | /api/categories/:id | 删除分类 | 需管理员 |

### 标签接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|--------|
| GET | /api/tags | 获取标签列表 | 公开 |
| GET | /api/tags/:id | 获取标签详情 | 公开 |
| POST | /api/tags | 创建标签 | 需管理员 |
| DELETE | /api/tags/:id | 删除标签 | 需管理员 |

### 评论接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|--------|
| GET | /api/comments/article/:articleId | 获取文章评论 | 公开 |
| GET | /api/comments | 获取所有评论 | 需管理员 |
| POST | /api/comments | 发表评论 | 需登录 |
| DELETE | /api/comments/:id | 删除评论 | 需登录（作者/管理员 |

## 数据库切换至 PostgreSQL

修改 `backend/.env` 中的 `DATABASE_URL`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/blog_db
```

并安装 PostgreSQL 驱动：

```bash
pip install psycopg2-binary
```

## 注意事项

1. 开发环境下，默认创建的用户都不是管理员，如需创建管理员账户，请直接在数据库中将 users 表的 is_admin 字段设置为 true
2. JWT 密钥请在生产环境中更换为安全的随机字符串
3. 生产环境部署时，请确保修改 ALLOWED_ORIGINS 配置
4. SQLite 仅适合开发环境使用，生产环境建议使用 PostgreSQL
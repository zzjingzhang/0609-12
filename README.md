# 旅游路线规划系统

基于 React + TypeScript + Tailwind CSS + Python + Flask + SQLite 开发的旅游路线规划系统，包含前台用户端和后台管理端。

## 项目结构

```
├── backend/                    # 后端 Flask 项目
│   ├── app.py                  # Flask 应用入口
│   ├── config.py               # 配置文件
│   ├── models.py               # 数据模型定义
│   ├── init_db.py              # 数据库初始化与种子数据
│   ├── requirements.txt        # Python 依赖
│   └── routes/                 # API 路由
│       ├── __init__.py
│       ├── auth.py             # 认证相关 API
│       ├── spots.py            # 景点 CRUD API
│       ├── routes.py           # 路线 CRUD / 收藏 / 分享 API
│       ├── comments.py         # 评论 API
│       └── admin.py            # 后台管理 API
├── frontend/                   # 前端 React 项目
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.tsx            # 入口文件
│       ├── App.tsx             # 路由配置
│       ├── index.css           # 全局样式
│       ├── api/                # API 请求封装
│       ├── contexts/           # React Context
│       ├── components/         # 公共组件
│       └── pages/              # 页面组件
│           ├── Home.tsx        # 首页
│           ├── Login.tsx       # 登录
│           ├── Register.tsx    # 注册
│           ├── Spots.tsx       # 景点列表
│           ├── SpotDetail.tsx  # 景点详情
│           ├── Routes.tsx      # 路线列表
│           ├── RouteDetail.tsx # 路线详情（含时间线）
│           ├── CreateRoute.tsx # 创建路线
│           ├── Favorites.tsx   # 收藏路线
│           ├── ShareView.tsx   # 分享查看
│           └── admin/          # 后台管理页面
│               ├── AdminLayout.tsx
│               ├── ManageSpots.tsx
│               ├── ReviewRoutes.tsx
│               └── ManageUsers.tsx
└── README.md
```

## 功能模块

### 前台功能
- **景点浏览**：浏览所有景点，支持按分类筛选、关键词搜索
- **路线创建**：登录用户可创建旅游路线，添加行程安排
- **行程安排**：路线详情页展示完整时间线，按天分组、按时序排列
- **收藏路线**：登录用户可收藏/取消收藏路线
- **行程分享**：路线作者可生成分享链接，无需登录即可查看
- **评论互动**：登录用户可在路线详情页发表评论

### 后台功能
- **景点管理**：新增、编辑、删除景点信息
- **路线审核**：审核用户提交的路线，通过或拒绝
- **用户管理**：查看用户列表，修改用户角色，删除用户

## 环境要求

- Python 3.8+
- Node.js 16+

## 后端启动方法

### 1. 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 初始化数据库

```bash
python init_db.py
```

该命令会创建 SQLite 数据库文件 `instance/travel.db`，并写入种子数据（包含管理员账号、普通用户、景点、路线、评论等）。

### 3. 启动后端服务

```bash
python app.py
```

后端运行在 http://127.0.0.1:8002

## 前端启动方法

### 1. 安装依赖

```bash
cd frontend
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

前端运行在 http://localhost:5102

### 3. 构建生产版本

```bash
npm run build
```

## 数据库初始化说明

项目使用 SQLite 数据库，无需额外安装数据库服务。

1. 首次运行后端时，需先执行 `python init_db.py` 初始化数据库
2. 该脚本会创建所有数据表并插入种子数据
3. 数据库文件位于 `backend/instance/travel.db`
4. 如需重置数据，重新运行 `python init_db.py` 即可（会清空并重建）

### 数据表说明

| 表名 | 说明 |
|------|------|
| users | 用户表（含用户名、邮箱、密码、角色等） |
| spots | 景点表（含名称、描述、位置、分类、评分等） |
| routes | 路线表（含标题、描述、时长、预算、审核状态等） |
| route_items | 路线行程表（含天数、顺序、时间、备注等） |
| favorites | 收藏表 |
| comments | 评论表 |

## 登录账号

### 前台用户

| 用户名 | 密码 | 说明 |
|--------|------|------|
| user1 | user123 | 普通用户，可浏览、创建路线、收藏、评论 |

### 后台管理员

| 用户名 | 密码 | 说明 |
|--------|------|------|
| admin | admin123 | 管理员，拥有后台管理权限（景点管理、路线审核、用户管理） |

## API 接口概览

| 接口 | 方法 | 说明 |
|------|------|------|
| /api/register | POST | 用户注册 |
| /api/login | POST | 用户登录 |
| /api/me | GET | 获取当前用户信息 |
| /api/spots | GET | 获取景点列表 |
| /api/spots/:id | GET | 获取景点详情 |
| /api/spots | POST | 新增景点（需登录） |
| /api/spots/:id | PUT | 编辑景点（需登录） |
| /api/spots/:id | DELETE | 删除景点（需登录） |
| /api/routes | GET | 获取路线列表 |
| /api/routes/:id | GET | 获取路线详情（含时间线） |
| /api/routes | POST | 创建路线（需登录） |
| /api/routes/:id | PUT | 编辑路线（需登录） |
| /api/routes/:id | DELETE | 删除路线（需登录） |
| /api/routes/:id/favorite | POST | 收藏/取消收藏 |
| /api/favorites | GET | 获取收藏列表 |
| /api/routes/:id/share | POST | 生成分享链接 |
| /api/share/:code | GET | 查看分享路线 |
| /api/routes/:id/comments | GET | 获取评论列表 |
| /api/routes/:id/comments | POST | 发表评论 |
| /api/comments/:id | DELETE | 删除评论 |
| /api/admin/routes/pending | GET | 获取待审核路线 |
| /api/admin/routes/:id/review | PUT | 审核路线 |
| /api/admin/users | GET | 获取用户列表 |
| /api/admin/users/:id | PUT | 修改用户信息 |
| /api/admin/users/:id | DELETE | 删除用户 |

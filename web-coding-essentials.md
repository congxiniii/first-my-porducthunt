# Web 开发必会技能指南

---

## 一、前端基础（Frontend Fundamentals）

### 1. HTML / HTML5
- 语义化标签（`<header>`, `<section>`, `<article>`, `<nav>` 等）
- 表单与表单验证
- Canvas 与 SVG 绘图
- 音视频标签
- SEO 友好的页面结构

### 2. CSS / CSS3
- 盒模型与布局（Flexbox、Grid）
- 响应式设计（Media Queries）
- 动画与过渡（Animation、Transition）
- 预处理器（SCSS/SASS、Less）
- CSS 变量与自定义属性
- Tailwind CSS / Bootstrap 等主流框架

### 3. JavaScript（核心中的核心）
- 基本语法：变量、作用域、闭包、原型链
- 异步编程：Promise、async/await、事件循环（Event Loop）
- DOM 操作与事件处理
- ES6+ 新特性：解构、箭头函数、模块化、Proxy、Map/Set
- 正则表达式
- 调试技巧（Chrome DevTools）

---

## 二、前端框架（Frontend Frameworks）

### 4. 主流框架（至少精通一个）
- **React**：Hooks、Context、Redux/Zustand、Next.js
- **Vue**：Composition API、Pinia、Vue Router、Nuxt
- **Angular**：RxJS、依赖注入、TypeScript 深度集成

### 5. 状态管理
- React：Redux Toolkit、Zustand、Jotai
- Vue：Pinia、Vuex
- 通用：Recoil、MobX

### 6. 路由与导航
- React Router / Vue Router
- 动态路由、懒加载、路由守卫
- 嵌套路由与布局

---

## 三、后端基础（Backend Fundamentals）

### 7. 服务端语言（至少掌握一门）
- **Node.js**（JavaScript/TypeScript）：Express、Koa、NestJS
- **Python**：Django、FastAPI、Flask
- **Go**：Gin、Echo
- **Java**：Spring Boot
- **PHP**：Laravel、ThinkPHP

### 8. RESTful & GraphQL API 设计
- RESTful 规范（资源命名、HTTP 动词、状态码）
- 请求验证与错误处理
- GraphQL 基础（Schema、Query、Mutation）
- API 版本管理
- 文档工具：Swagger、Postman

### 9. 认证与授权
- Session / Cookie-based Auth
- JWT（JSON Web Token）
- OAuth 2.0 / OIDC
- 社交登录集成
- 权限控制（RBAC、ACL）

---

## 四、数据库（Database）

### 10. 关系型数据库
- **MySQL / PostgreSQL**
- 数据建模与表设计
- SQL 查询优化（索引、EXPLAIN）
- 事务与锁机制
- 连接池与连接管理

### 11. 非关系型数据库
- **Redis**：缓存、Session 存储、消息队列
- **MongoDB**：文档模型、聚合管道
- **Elasticsearch**：全文搜索与日志分析

### 12. ORM / ODM 框架
- Prisma、TypeORM（Node.js）
- SQLAlchemy（Python）
- Mongoose（MongoDB）

---

## 五、版本控制与协作

### 13. Git（必备中的必备）
- 常用命令：`add` / `commit` / `push` / `pull` / `merge` / `rebase`
- 分支策略（Git Flow、Trunk-Based）
- 解决冲突
- GitHub / GitLab / Gitee 使用
- CI/CD 集成

---

## 六、部署与 DevOps

### 14. 基础运维
- Linux 常用命令
- Nginx / Apache 反向代理
- 域名与 DNS 配置
- HTTPS / SSL 证书

### 15. 容器化
- Docker 基础（Dockerfile、docker-compose）
- 镜像构建与优化
- 容器编排基础（K8s 可进阶）

### 16. CI/CD
- GitHub Actions / GitLab CI
- 自动化测试与部署
- 环境管理（Dev / Staging / Production）

### 17. 云服务
- 阿里云 / 腾讯云 / AWS 基础
- 对象存储（OSS/S3）
- CDN 加速
- 云函数（Serverless）

---

## 七、测试（Testing）

### 18. 前端测试
- 单元测试：Jest、Vitest
- 组件测试：Testing Library、Vue Test Utils
- E2E 测试：Cypress、Playwright

### 19. 后端测试
- 单元测试与集成测试
- API 测试（Supertest）
- 数据库测试（Test Containers）
- 压力测试（ab、k6）

---

## 八、工程化与工具链

### 20. 构建工具
- Webpack / Vite / esbuild
- Babel / SWC 编译
- 代码分割与懒加载
- Tree Shaking 优化

### 21. 包管理
- npm / yarn / pnpm
- 私有包与 Monorepo（Nx、Turborepo）
- 语义化版本

### 22. 代码质量
- ESLint + Prettier
- Husky + lint-staged（Git Hooks）
- TypeScript 类型检查
- EditorConfig

---

## 九、网络与安全（Network & Security）

### 23. 网络基础
- HTTP/HTTPS 协议
- TCP/IP、DNS 原理
- WebSocket
- CORS 与跨域解决方案

### 24. 安全必备
- XSS、CSRF、SQL 注入防御
- 密码加密（bcrypt、argon2）
- HTTPS 强制
- 安全头设置（CSP、HSTS）

---

## 十、软技能与工程素养

### 25. 架构思维
- MVC / MVP / MVVM
- 模块化与组件化设计
- 设计模式的灵活运用
- 微服务与单体架构取舍

### 26. 性能优化
- 前端：懒加载、图片优化、代码分包
- 后端：缓存策略、数据库查询优化
- 性能指标：LCP、TTFB、FP/FCP
- Lighthouse 审计

### 27. 沟通与协作
- 需求理解与拆解
- Code Review 文化
- 技术文档写作
- 敏捷开发流程（Scrum / Kanban）

---

## 学习路线建议

| 阶段 | 内容 | 目标 |
|------|------|------|
| 🟢 入门 | HTML + CSS + JS 基础 + Git | 能写静态页面 |
| 🟡 初级 | 前端框架 + 后端基础 + 数据库 | 能独立完成全栈小项目 |
| 🟠 中级 | 工程化 + 测试 + 部署 + 安全 | 能参与生产项目 |
| 🔴 高级 | 架构设计 + 性能优化 + DevOps | 能主导技术选型与架构 |

---

*2026-06-02 · 金豆整理*

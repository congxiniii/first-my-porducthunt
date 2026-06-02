# 测试报告: ProductHunt MVP

**任务ID:** PH-001
**测试日期:** 2026-06-02
**测试人:** QA

## 1. 评审项总览

| 评审项 | 结果 | 说明 |
|--------|------|------|
| SQL Schema | ⚠️ | 基础结构正确，但缺少 CHECK 约束和 RLS 策略 |
| Seed 数据 | ✅ | 8 个合理 mock 产品，投票数据符合预期 |
| 投票逻辑 | ⚠️ | DB 层面 UNIQUE 约束正确，但 RPC 函数缺少 votes_count ≥ 0 保护 |
| visitor_id | ⚠️ | 实现与 PRD 方案不同（localStorage vs 浏览器指纹），且有安全上下文依赖 |
| 表单校验 | ⚠️ | 基础校验到位，但 description 上限与 PRD 不一致（5000 vs 2000） |
| 日期逻辑 | ✅ | 前后端双重验证，past date 被正确拦截 |
| 类型安全 | ⚠️ | TypeScript 编译通过，但 ProductCard 中的 URL 解析无类型保护 |

## 2. Bug 清单

### Bug #1 [P1] — 光标分页功能未实现，无限滚动展示重复数据

- **文件:** `src/hooks/useProducts.ts`
- **严重性:** P1 — Critical
- **描述:** `fetchProducts` 接收 `cursor` 参数，但 cursor-based 过滤逻辑被注释掉了（实际代码如下）：
  ```ts
  if (cursor !== null) {
    // We need to fetch items with votes_count <= votes_count of cursor item
    // and id < id for items with same votes_count
    // This is a simplified approach — we fetch and filter
  }
  ```
  每次翻页重新请求全部数据，返回与首页相同的 20 个产品（limit 设定为 21，但前 20 个始终相同）。
- **影响:** 用户滚动加载更多时，看到的始终是同一批产品，无限循环。
- **建议修复:** 实现基于 `votes_count` 和 `id` 的复合游标过滤。例如：
  ```ts
  // cursor format: { votes_count: number, id: number }
  if (cursor !== null) {
    query = query.or(
      `votes_count.lt.${cursor.votes_count},` +
      `and(votes_count.eq.${cursor.votes_count},id.lt.${cursor.id})`
    );
  }
  ```

### Bug #2 [P1] — `new URL()` 在 ProductCard 中可能抛出异常导致组件崩溃

- **文件:** `src/components/ProductCard.tsx`，第 47-48 行
- **严重性:** P1 — Critical
- **描述:** 
  ```tsx
  {new URL(product.website_url).hostname}
  ```
  如果 `product.website_url` 不是一个合法 URL（例如被恶意提交或通过 API 直接插入非法值），`new URL()` 会抛出 `TypeError`。React 在渲染期间抛出此异常会导致整个组件树卸载（因无 Error Boundary）。
- **影响:** 产品列表中只要有任何一个产品的 `website_url` 无效，整页白屏。
- **建议修复:** 使用 try/catch 包裹或使用 URL 校验函数：
  ```tsx
  try { new URL(product.website_url).hostname } catch { product.website_url }
  ```

### Bug #3 [P1] — 无 React Error Boundary，组件渲染异常导致白屏

- **文件:** `src/main.tsx`
- **严重性:** P1 — Critical
- **描述:** 应用根组件没有任何 Error Boundary 包裹。一旦任意子组件在渲染过程中抛出异常（如 Bug #2），整个 React 应用会卸载，用户看到白屏。
- **建议修复:** 在 `App` 组件或 `main.tsx` 中添加 Error Boundary（React 19 可用 `react-error-boundary` 或自定义 ErrorBoundary 类组件），并展示友好的错误恢复界面。

### Bug #4 [P2] — localStorage 被清除后同一用户可再次投票

- **文件:** `src/lib/visitor.ts`
- **严重性:** P2 — Major
- **描述:** visitor_id 完全依赖 localStorage 缓存的 UUID。用户清除浏览器数据（localStorage）后重新生成新 UUID → 新 visitor_id → 之前投过的产品又可再次投票。违反了 PRD 的 AC-08（刷新后投票状态保留）。
- **影响:** 用户可以主动绕过一人一票限制。虽然 PRD 中 B-01 由 UNIQUE 约束兜底，但清理 localStorage 后相当于换了一个"虚拟人"。
- **建议修复:** 结合 localStorage UUID + 浏览器指纹（userAgent + screen 信息）生成 salted hash。也可以使用 `IndexedDB` 作为第二道存储防线。

### Bug #5 [P2] — `crypto.subtle.digest` 需要安全上下文 (HTTPS)

- **文件:** `src/lib/visitor.ts`
- **严重性:** P2 — Major
- **描述:** `crypto.subtle.digest("SHA-256", ...)` 在非安全上下文（HTTP 而非 HTTPS）中不可用，`crypto.subtle` 为 `undefined`，导致 `getVisitorId()` 抛出 TypeError，投票功能完全失效。
- **影响:** 如果部署在 HTTP 环境（如开发服务器或 HTTP-only 的 preview 部署），投票功能崩溃。
- **建议修复:** 在 `sha256()` 函数中添加 fallback：
  ```ts
  if (!crypto.subtle) {
    // Fallback: simple hash for non-secure contexts
    return simpleHash(message); // e.g. manual SHA-256 or SHA-1 polyfill
  }
  ```

### Bug #6 [P2] — description 字段长度与 PRD 不一致（5000 vs 2000）

- **文件:** `src/pages/SubmitProductPage.tsx` (maxLength=5000) vs PRD 规范 (2000)
- **严重性:** P2 — Major
- **描述:** 
  - PRD（3.3节）：description 最大 **2000** 字
  - 前端 `SubmitProductPage.tsx`：`maxLength={5000}`
  - 数据库 schema：`TEXT`（无限制）
  - 前端校验 `useSubmitProduct.ts`：`form.description.length > 5000`
  
  三处标准各不相同，无法保证一致性。
- **建议修复:** 统一到 PRD 规范的 2000 字符，数据库也应加 CHECK 约束。

### Bug #7 [P2] — 数据库缺少 CHECK 约束

- **文件:** `supabase/schema.sql`
- **严重性:** P2 — Major
- **描述:** 表字段没有任何 CHECK 约束。绕过前端的直接 API 调用可以插入：
  - 空字符串的 `name`，超过 100 字符的 `name`
  - 超过 200 字符的 `tagline`
  - `website_url` 为任意字符串（包括非 URL）
  - `votes_count` 为负数
  
  根据 PRD 第 5 章（B-04/B-05/B-06），应"前后端双重校验"。
- **建议修复:**
  ```sql
  ALTER TABLE products ADD CONSTRAINT chk_name_len 
    CHECK (char_length(name) BETWEEN 1 AND 100);
  ALTER TABLE products ADD CONSTRAINT chk_tagline_len 
    CHECK (char_length(tagline) BETWEEN 1 AND 200);
  ALTER TABLE products ADD CONSTRAINT chk_votes_non_negative 
    CHECK (votes_count >= 0);
  ALTER TABLE products ADD CONSTRAINT chk_website_url_format
    CHECK (website_url ~ '^https?://');
  ```

### Bug #8 [P2] — RLS 策略未定义（schema.sql 不可独立部署）

- **文件:** `supabase/schema.sql`
- **严重性:** P2 — Major
- **描述:** 数据库 schema 中没有任何 RLS（Row Level Security）策略。Supabase 新建表默认启用 RLS，而 anon key 在没有策略时无法访问任何表。这意味着：
  1. `hasVoted()` → `supabase.from("votes").select("id")...` 会返回 401
  2. `submitProduct()` → `supabase.from("products").insert(...)` 会返回 401
  3. 只有 `vote_for_product` RPC 因 `SECURITY DEFINER` 可以正常执行
  
  开发者可能已在 Supabase Dashboard 手动禁用了 RLS，但 `schema.sql` 缺少相应配置，导致项目不可移植。
- **建议修复:** 在 schema.sql 中添加 RLS 策略：
  ```sql
  ALTER TABLE products ENABLE ROW LEVEL SECURITY;
  ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
  
  CREATE POLICY "Anyone can read products" ON products 
    FOR SELECT USING (true);
  CREATE POLICY "Anyone can insert products" ON products 
    FOR INSERT WITH CHECK (true);
  CREATE POLICY "Anyone can read votes" ON votes 
    FOR SELECT USING (true);
  -- votes INSERT handled by SECURITY DEFINER RPC only
  ```

### Bug #9 [P3] — URL 正则校验过于宽松

- **文件:** `src/hooks/useSubmitProduct.ts`
- **严重性:** P3 — Minor
- **描述:** `URL_REGEX = /^https?:\/\/.+\..+/i` 允许 `https://a..b` 等非法 URL。虽然 MVP 阶段可接受，但应使用更严格的验证。
- **建议修复:** 使用 `new URL()` 验证或更严谨的正则。

### Bug #10 [P3] — 未使用 date-fns 包但已安装

- **文件:** `package.json`（依赖中包含 `"date-fns": "^4.1.0"`）
- **严重性:** P3 — Minor
- **描述:** `date-fns` 列为依赖但从未在代码中导入。所有日期操作使用原生 `Date` 对象完成，增加了不必要的包体积。
- **建议修复:** 移除未使用的依赖。

## 3. 质量评分与建议

### 总体评分: 6.5 / 10

**优势:**
- 项目结构清晰，TypeScript 编译零错误
- 投票核心逻辑的数据库约束正确（UNIQUE 约束 + 原子 RPC 函数）
- 前端 UI 组件拆分明细，动画和交互反馈完整
- 表单校验基础到位（必填字段、最大长度、URL 格式）
- visitor_id 系统设计合理（salt + SHA-256 对隐私友好）

**主要风险:**
1. **P1 × 3**: 分页功能失效 + URL 渲染崩溃 + 无 Error Boundary → 直接影响核心用户体验
2. **P2 × 5**: 描述长度不一致、缺少 DB 约束、visitor_id 可绕过、HTTPS 依赖未处理、RLS 缺失
3. **非功能缺失**: 无服务端数据校验、无 RLS、无 IP 限流

**关键建议（按优先级）:**
1. **立即修复 P1 三连**: 分页游标过滤 + ProductCard URL 容错 + Error Boundary
2. **统一描述长度**: PRD 说 2000 → 统一改为 2000，数据库加 CHECK
3. **补充 RLS 策略**: 保证 schema.sql 可直接部署
4. **增强 visitor_id 持久性**: 结合 localStorage + 浏览器指纹
5. **添加 crypto.subtle fallback**: 保证 HTTP 环境下投票可用

## 4. Sign-off

❌ **No** — 检测到 3 个 P1 级别 bug，需要修复后重新评审。P0/P1 全部通过后才可 sign-off。

---

*报告由 QA Agent 自动生成 | 测试范围：代码评审 + SQL 评审 | 无浏览器测试*

## 回归验证 (2026-06-02)

### 逐 Bug 验证详情

#### Bug #1 [P1] — 光标分页功能未实现
**文件:** src/hooks/useProducts.ts
**验证结果:** ✅ Fixed
**验证详情:**
- 游标过滤逻辑已实现，使用 Supabase .or() 查询构造器
- 复合条件正确：votes_count.lt.{cursor.votesCount} 或 and(votes_count.eq.{cursor.votesCount},id.lt.{cursor.id})
- fetchProducts 接收 Cursor | null，cursor !== null 时执行过滤
- getNextPageParam 正确从最后一笔取 { votesCount, id } 作为下一页游标
- useInfiniteQuery 集成正确，initialPageParam: null
- 注意：Cursor 接口字段名 votesCount（驼峰）与 DB 列 votes_count（蛇形）通过映射传递，逻辑正确

#### Bug #2 [P1] — URL 渲染崩溃
**文件:** src/lib/utils.ts, src/components/ProductCard.tsx
**验证结果:** ✅ Fixed
**验证详情:**
- safeGetHostname() 在 utils.ts 已实现，使用 try/catch 包裹 new URL(url).hostname
- catch 分支返回原始 url，确保异常时不崩溃且保留可视信息
- ProductCard.tsx 已从 @/lib/utils 导入 safeGetHostname 并使用
- 同时 ProductCard.tsx 有 website_url && 条件渲染，进一步防御空值

#### Bug #3 [P1] — 缺少 Error Boundary
**文件:** src/components/ErrorBoundary.tsx, src/main.tsx
**验证结果:** ✅ Fixed
**验证详情:**
- ErrorBoundary.tsx 创建为类组件，实现 getDerivedStateFromError 和 componentDidCatch
- main.tsx 中 <ErrorBoundary> 正确包裹 <App />
- 错误状态下展示友好 UI：警告图标、"Something went wrong" 标题 + 描述 + Refresh Page 按钮
- 开发模式下通过 console.error 记录错误信息

#### Bug #5 [P2] — crypto.subtle HTTPS 依赖
**文件:** src/lib/visitor.ts
**验证结果:** ✅ Fixed
**验证详情:**
- sha256() 函数添加了 crypto.subtle 是否为 undefined 的判断
- HTTPS 安全上下文下使用 crypto.subtle.digest("SHA-256", ...)
- HTTP 非安全上下文使用简单 hash fallback（循环移位 + 累加）
- 注意：fallback 是简单哈希而非 SHA-256 polyfill，碰撞概率高于标准 SHA-256，但 MVP 阶段可接受

#### Bug #6 [P2] — description 长度不一致
**文件:** src/pages/SubmitProductPage.tsx, src/hooks/useSubmitProduct.ts
**验证结果:** ✅ Fixed
**验证详情:**
- SubmitProductPage.tsx: maxLength={2000} ✅（原为 5000）
- useSubmitProduct.ts: form.description.length > 2000 ✅（原为 5000）
- DB schema 中 description 为 TEXT（无长度限制），未添加 description 的 CHECK 约束
- 注意：前端/校验层已统一至 2000，但 DB 层无描述长度保护，建议后续补充 chk_description_len

#### Bug #7 [P2] — 缺少 CHECK 约束
**文件:** supabase/schema.sql
**验证结果:** ✅ Fixed
**验证详情:**
- chk_name_len: CHECK (char_length(name) BETWEEN 1 AND 100) ✅
- chk_tagline_len: CHECK (char_length(tagline) BETWEEN 1 AND 200) ✅
- chk_votes_non_negative: CHECK (votes_count >= 0) ✅
- chk_website_url_format: CHECK (website_url ~ '^https?://') ✅
- 全部 4 条 CHECK 约束已追加到 schema.sql，与原推荐修复完全匹配

#### Bug #8 [P2] — 缺少 RLS 策略
**文件:** supabase/schema.sql
**验证结果:** ✅ Fixed
**验证详情:**
- ALTER TABLE products ENABLE ROW LEVEL SECURITY ✅
- ALTER TABLE votes ENABLE ROW LEVEL SECURITY ✅
- POLICY "Anyone can read products": FOR SELECT USING (true) ✅
- POLICY "Anyone can insert products": FOR INSERT WITH CHECK (true) ✅
- POLICY "Anyone can read votes": FOR SELECT USING (true) ✅
- votes INSERT 由 SECURITY DEFINER RPC 处理（符合预期设计）

#### Bug #10 [P3] — 未使用的 date-fns
**文件:** package.json
**验证结果:** ✅ Fixed
**验证详情:**
- package.json 中依赖项已移除 date-fns
- 当前依赖列表：@radix-ui/react-dialog, @supabase/supabase-js, @tanstack/react-query, react, react-dom, react-router-dom, lucide-react, clsx, tailwind-merge, tailwindcss-animate, class-variance-authority
- 无 date-fns 引用

### 回归验证总结表

| Bug # | 严重性 | 修复状态 | 确认人 |
|-------|--------|----------|--------|
| #1 | P1 | ✅ Fixed | QA |
| #2 | P1 | ✅ Fixed | QA |
| #3 | P1 | ✅ Fixed | QA |
| #5 | P2 | ✅ Fixed | QA |
| #6 | P2 | ✅ Fixed | QA |
| #7 | P2 | ✅ Fixed | QA |
| #8 | P2 | ✅ Fixed | QA |
| #10 | P3 | ✅ Fixed | QA |

### 未修复的已知问题（在本次修复范围外）

| Bug # | 严重性 | 状态 | 说明 |
|-------|--------|------|------|
| #4 | P2 | ❌ Not Addressed | localStorage 清除后可再次投票——需结合浏览器指纹增强 |
| #9 | P3 | ❌ Not Addressed | URL 正则校验过于宽松（/^https?:\/\/.+\..+/i） |

### 最终签名

**所有 P0/P1 问题:** ✅ All Passed
**Bug #6 DB 层补充建议:** 建议后续追加 description 长度的 CHECK 约束至 schema.sql
**Sign-off:** ✅ Yes — 所有已修复 Bug 验证通过，无新增回归问题

---

*回归验证由 QA Agent 自动执行 | 验证日期: 2026-06-02 | 验证范围: 源代码审查 + SQL 审查*

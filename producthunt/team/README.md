# ProductHunt 项目 — 三人团队协作体系

基于 `agent-team-orchestration` skill 搭建。

## 团队角色

| 角色 | 职责 | 模型建议 |
|------|------|---------|
| **Orchestrator (金豆)** | 任务路由、状态追踪、优先级决策、跨角色协调 | 高推理模型 |
| **PM** | 需求分析、PRD 编写、需求澄清、范围控制 | 高推理模型 |
| **Developer** | 代码实现、架构落地、单元测试 | 中高推理模型 |
| **QA** | 测试方案、测试执行、质量门禁、回归验证 | 高推理模型 |

## 核心工作流

```
Inbox → PM(需求分析) → Developer(实现) → QA(测试) → Done
         ↕ 评审反馈       ↕ 评审反馈         ↑
```

每个非 trivial 的功能走完整链路。简单修复可跳过 PM，但 Developer → QA 不能跳。

## 目录结构

```
producthunt/team/
├── README.md               ← 本文件
├── agents/
│   ├── pm/SOUL.md
│   ├── developer/SOUL.md
│   └── qa/SOUL.md
├── workflows/
│   └── feature-lifecycle.md
└── shared/
    ├── specs/              ← PRD、需求文档
    ├── artifacts/          ← 代码产出
    ├── tests/              ← 测试计划、测试报告
    └── decisions/          ← 架构/产品决策记录
```

## 快速启动

1. 处理新需求 → 参考 `workflows/feature-lifecycle.md`
2. 创建 spawn 任务 → 使用 `spawn-templates.md` 中的模板
3. 查看状态 → 检查 `/shared/` 下对应目录

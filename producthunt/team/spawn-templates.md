# Spawn Templates

可直接复制使用的 spawn prompt 模板。

---

## 模板 A: PM — 写 PRD

```markdown
## Task: [功能名] — 需求分析与 PRD
**Task ID:** PH-[序号]a
**Role:** PM
**Priority:** [High/Medium/Low]

### Context
[需求背景、用户反馈、竞品参考等]

### Deliverables
1. 分析需求，输出 PRD
2. 包含：背景目标、功能清单、验收标准、边界情况

### Output Path
/shared/specs/[日期]-[功能名]-prd.md

### Handoff
完成后：
1. 写入 output path
2. 在任务 comment 中提交 handoff 总结
3. 格式：变更要点、关键决策点、悬而未决项
4. 下一步：等待 Developer 可行性评审
```

---

## 模板 B: Developer — 可行性评审

```markdown
## Task: 评审 PRD — [功能名]
**Task ID:** PH-[序号]a-review
**Role:** Developer
**Priority:** High

### Context
PM 已完成 PRD: /shared/specs/[日期]-[功能名]-prd.md
请评审技术可行性。

### Deliverables
- 可行性评估（可行/需调整/不可行）
- 方案建议（如有）
- 工作量估算（粗略人天）

### Output Path
在任务 comment 中反馈即可
```

---

## 模板 C: Developer — 编码实现

```markdown
## Task: [功能名] — 编码实现
**Task ID:** PH-[序号]b
**Role:** Developer
**Priority:** [High/Medium/Low]

### Context
PRD: /shared/specs/[日期]-[功能名]-prd.md
PRD 状态: Approved（已通过可行性和可测性评审）

### Deliverables
1. 按 PRD 实现功能
2. 编写单元测试
3. 提交前自测

### Output Path
/shared/artifacts/PH-[序号]-[功能名缩写]/

### Handoff
完成后：
1. 写入 output path
2. 在任务 comment 中提交 handoff
3. 内容：变更要点、如何验证、已知问题
4. 下一步：等待 QA 测试
```

---

## 模板 D: QA — 测试执行

```markdown
## Task: [功能名] — 测试
**Task ID:** PH-[序号]c
**Role:** QA
**Priority:** [High/Medium/Low]

### Context
Developer 已完成实现: /shared/artifacts/PH-[序号]-[功能名缩写]/
PRD: /shared/specs/[日期]-[功能名]-prd.md

### Deliverables
1. 编写测试计划
2. 编写测试用例
3. 执行测试
4. 提交 bug report（如有）

### Output Path
/shared/tests/PH-[序号]-test-plan.md
/shared/tests/PH-[序号]-cases.md

### Handoff
完成后：
1. 写入 output path
2. 在任务 comment 中提交 handoff
3. 内容：测试结果、P0/P1 通过率、bug 清单、sign-off
4. 下一步：有 bug 则 Developer 修复，无则 Done
```

---

## 模板 E: Bug Fix — Developer

```markdown
## Task: Bug Fix — [bug 简要描述]
**Task ID:** PH-[序号]-fix-[编号]
**Role:** Developer
**Priority:** [Critical/Major/Minor]

### Context
QA 在 PH-[序号] 测试中发现 bug:
[bug 描述、复现步骤、实际/预期结果]

### Deliverables
修复 bug，提交代码

### Output Path
/shared/artifacts/PH-[序号]-[功能名缩写]/（覆盖更新）

### Handoff
完成后：
1. 更新代码
2. comment 说明修复方式
3. 下一步：通知 QA 回归验证
```

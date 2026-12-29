---
name: architecture-design-review
description: 架构设计与合理性评估 — 用优秀架构师的思考方式：先质量目标与场景，再边界 / 依赖 / 数据所有权，比较选项、明说取舍，把约束变成 fitness function。触发：架构怎么设计、模块怎么拆、技术选型、这个方案合理吗、评估架构、新功能放哪、架构债、ADR。
version: 0.1.0
kind: capability
loads: references/architecture-card.md, references/adr-template.md
status: active
owner: 老板
---

# 🏛️ 架构设计与合理性评估（architecture-design-review）

## 职责

在写代码 / 定方案前，把架构想清楚；也能对已有架构做可证的评估。
只回答两件事：**该不该这么设计**、**怎么证明它合理**。

## 不做什么

- 不替产品判断该不该做（`requirement-translation` / `rd-brainstorm` / 产品评审）
- 不拆任务（`rd-plan`）、不审实现代码（`rd-review`）——本技能只产出评价与决策材料
- 不替代 `tech-review` 的正式评审；本技能出材料，给它审
- 不靠印象：读代码用 `code-explore`，不问「应该是这样吧」

## 何时用

- 「架构怎么设计 / 模块怎么拆 / 新功能放哪 / 要不要拆进程 / 技术选型」
- 「这个方案合理吗 / 评估一下架构 / 这块有架构债吗 / 为什么这么设计」
- `rd-brainstorm` 选型后、`rd-plan` 写 `design.md` 前（跨模块 / 新模块 / 改契约 / 引入第三方时）
- 单文件 / 低风险：走**轻量档**，不背整套流程

## 前置读取（单一真源，不复制）

- 判据 + 参考架构：`~/workspace/ai-agent-kit/references/ai-engineering-architecture-review.md`
- 行为规范（N14 长期方案、N5 每个纠正 → 确定性检查）：`references/ai-engineering-standard.md`
- 设计 / UI：项目 `docs/ui/design-system.md`、`page-spec`（若有）
- 代码事实：`code-explore` 先索引，不凭印象

## 优秀架构师的思考动作（8 条）

1. 先问问题、质量目标、约束，**再谈结构**（不先画图）
2. 先画**依赖方向 + 数据所有权 / 真相源**，再画分层框
3. 永远 2–3 个选项 + 取舍；写「**什么情况下改主意**」
4. 先找最贵的、不可逆的决定；可逆的延迟决定（last responsible moment）
5. 约束 → **fitness function**（能让 CI 红），让错误写不出来
6. 决策 → **ADR**（背景 / 决定 / 后果 / 备选）
7. 借参考架构的**模式**，不照抄：Grokbot/Dune 的约束、VS Code 的进程隔离、Slack 的 action 协议、Figma 的 server order、Linear 的 log+checkpoint
8. 先减复杂度（YAGNI）；改完复评

## 模式 A · 设计（Design）

输入：需求 spec / 问题 / 现状。

0. 定**质量目标 ≤5 + 硬约束 + 非目标**（写下来，别在脑子里）
1. 摸底（`code-explore`）：模块 / 进程 / 边界 / 依赖方向 / 数据归属 / 真相源 / 现状痛点
2. 写 **5–10 个可量场景**：刺激 → 响应 → 怎么量
3. 出 **2–3 个候选**（含「不改」）；每个写：边界、依赖方向、数据归属、代价、风险、何时选它
4. **6 维比较**（每维 0–2 + 证据，**不给总分**）：边界与依赖方向 / 耦合 / 内聚 / 单一真源 / 复杂度上限 / 可验证
5. 推荐：一句结论 + **最强反方** + 什么情况下改主意
6. 产出：**ADR** + 边界 / 契约（类型、schema、接口）+ **fitness function 清单**（哪条 lint / 测试 / CI）
7. 未知 → 写「待确认」+ 当前假设；不编

## 模式 B · 评估（Review）

0. 定质量目标 + 场景
1. 取证据：文件 / 数字 / 命令（没量就写「未量」）
2. **6 维 0/1/2**（0 缺 / 1 靠约定 / 2 自动可证），逐维带证据，**不给总分**
3. ATAM：敏感点 / 权衡点 / 风险
4. 建议 P0–P2，每条说「转成哪个 fitness function」
5. 复评：用什么命令 / 看哪个数字，证明改好了

## 轻量档（单文件 / 低风险）

质量目标 + 2 个选项 + 风险。不走完整 7 步；但「没质量目标不下结论」不变。

## 硬规则

- 没质量目标**不下结论**
- 结论必带证据（文件 / 数字 / 命令）
- **≥2 个选项**，必须写取舍与「何时改主意」
- 6 维逐维打分，**不给总分**（平均分会掩盖 0 分）
- 约束尽量自动化；不能自动 → 写人工评审 + 清单
- 默认长期方案、不拿补丁过关（N14）；临时止血 = 登记长期方案 + owner + 到期
- 判据与参考架构**不复制**，引真源

## 产出物

- 一页评估卡：`references/architecture-card.md`
- ADR：`references/adr-template.md`

## 与其它 skill 的关系

- 上游：`requirement-translation` → `rd-brainstorm`（选项探索）/ `ux-prototype-designer`（交互）
- 本技能：把架构定下来（决策 + 契约 + fitness）
- 下游：`rd-plan`（拆任务）、`tech-review`（审方案）、`rd-execute`、`rd-review`

## 完成判据

- [ ] 质量目标 + 场景已落盘
- [ ] ≥2 个选项 + 取舍 + 何时改主意
- [ ] 6 维分 + 证据（评估）/ 决定 + fitness 清单（设计）
- [ ] 待确认项列出来了

# 跨角色质疑边（总表）

> 2026-12-29 从 Hub SKILL.md 移出（瘦身）。各角色 skill 的「跨角色质疑边」声明引用本表；呈现格式 / 禁止 / 回流仲裁见 `challenge-playbook.md`。

## 跨角色质疑边（反馈回路，非单向接力）

> 通用规则（质疑呈现格式 / 禁止 / 回流仲裁）见 `references/challenge-playbook.md`；盲测规则见 `references/blind-test-playbook.md`。各角色 skill 的「跨角色质疑边」小节引用之。

评审链不是单向流水线，角色间存在**逆向质疑**与**独立验证**反馈边（质疑须落可观测判据，禁止主观扯皮）：

| 质疑边 | 发起角色 | 目标角色 | 质疑内容 | 回流动作 |
|--------|---------|---------|---------|---------|
| 产品→需求 | 产品评审（人 / rd-brainstorm 产品视角） | requirement-translation | spec 价值正确性 / 优先级 / 是否真解决用户问题（做不做对的事） | 回拉重转需求 spec |
| 需求→方案 | requirement-translation | rd-brainstorm / rd-plan | 方案是否偏离需求 spec 的验收判据 | 回拉重对齐需求 |
| 开发→需求 | rd-execute | requirement-translation | 需求不可落地 / 歧义 / 反例缺失 | 重转需求 spec |
| 测试→开发 | test-verification | rd-execute | 产物未满足验收判据（可复现反例） | 交开发修复，测试不改码 |
| 测试→需求 | test-verification | requirement-translation | 验收判据缺失 / 不可测 | 补判据 |
| 设计→原型 | `design-reviewer` | `ux-prototype-designer` | 原型阻塞项（反例 + 判据编号） | **退回重出**，评审不代改 |
| 设计→需求 | `design-reviewer` | `requirement-translation` | 需求未定义交互却要求脑补 / 判据不可审 | 补判据 |
| 设计→开发 | `design-reviewer` | `rd-execute` | D3 实现漂移项 | 交开发修复，评审不改码 |
| 原型→设计 | `ux-prototype-designer` | `design-reviewer` | 判据不可实现 / 与目标端平台冲突 | 复核判据 |
| 契约→方案 | `contract-reviewer` | `rd-plan` | 破坏性变更无迁移路径 / 无消费方清单 | 改方案或补消费方清单 |
| 契约→开发 | `contract-reviewer` | `rd-execute` | 消费方未同步（如 import 型消费方仍用已删类型） | 交开发整改，评审不改码 |
| 发布→开发/方案 | `release-reviewer` | `rd-execute` / `rd-plan` | 依赖顺序错 / 配置不一致 / 无回滚锚点 | 整改后放行 |

要点：
- 所有质疑须以**具体反例 + 必然失败清单 + 严重级 + 是否阻塞**呈现，禁止"感觉不对"式主观否定（呼应 thinking-checklist 辨证纪律）。
- 最终仲裁权在人：质疑流到「人审节点」时由人裁决，确认权始终在人（见 AGENT.md 人审节点）。
- 本数字人为单本体，跨角色质疑是同行评审模拟（perspective-taking）；何时升为独立 agent 见 `RATIONALE.md` §2。


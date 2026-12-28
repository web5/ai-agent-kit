# 批次声明 · 新增 capability-consolidation skill · 2026-12-28

> 本文件是**批次声明**（登记结构层核验 + 行为层待采集），不是分数基线。
> 格式参照 `architecture-design-review-2026-12-25.md`：没跑过的不写「通过」。

## 头部信息

| 项 | 值 |
|----|----|
| kit commit | 待本批次合入后回填 |
| 变更摘要 | 新增 `skills/capability-consolidation/`：能力沉淀与承载形态判据（要不要沉淀 → 提示词/技能/工具/脚本/服务/门禁），含 RATIONALE.md；接入 S2 白名单、AGENT 资产维护型能力、README、L2 路由用例 R32–R34。来源：AiWorkspace 主理人标准规范讨论 v0.1。 |
| 被测模型 | 未采集 |
| 温度 / 采样 | 未采集 |
| 每任务运行次数 | 未采集 |
| judge 模型 | 未采集 |
| 人工复检比例 | 未采集 |
| 评测人 | 未采集 |
| 日期 | 2026-12-28 |

## 为什么以批次声明处置

- 本机未配置无头 agent 采集命令（`AGENT_CMD`），`scripts/run-eval.sh` 不可跑 → **不主张已评测**。
- 本批只做 L1 结构核验 + L2 用例冻结；行为层登记为待采集。
- 新增能力为增量，不改既有 rd-* 流水线语义。

## L1 核验（已验证）

- `bash scripts/check-structure.sh` → 通过（S1~S8）
- 新 skill：`kind: capability`，name 与目录一致，version 存在；子目录无未登记资产
- S2 白名单已加 `capability-consolidation`

## L2 路由用例（已冻结，待重跑）

- `evals/cases/routing.md` 追加 R32 / R33 / R34（期望均分派到 `capability-consolidation`）

## 结论与下一轮 intent

- 合并判定：可合并（结构层已验证；行为分数未采集）
- 下一轮 intent：配置 AGENT_CMD 后重跑 L2 全量（含新 R32–R34）

## 追加：v0.2.0 外部对照（同日）

- 对照 Lauren Tan（SpaceX AI）公开演讲要点、Anthropic《Skills explained》《Building agents with Agent Skills》、OpenAI《Shell、技能与压缩》、Sarvam 指南后修订：先看确定性层、沉淀前五问、同一个错不提醒第二遍、先跑通一次再自动化、技能按需加载（判断 / scripts / references）。
- L1 重跑：`bash scripts/check-structure.sh` 通过。
- 行为层仍未采集。

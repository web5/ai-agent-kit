# 批次声明 · 新增 architecture-design-review skill · 2026-12-25

> 本文件是**批次声明**（登记结构层核验 + 行为层待采集），不是分数基线。
> 格式参照 `llm-wiki-batch-2026-09-11.md`：没跑过的不写「通过」。

## 头部信息

| 项 | 值 |
|----|----|
| kit commit | 待本批次合入后回填 |
| 变更摘要 | 新增 `skills/architecture-design-review/`（设计 / 评估两模式；参考卡 + ADR 模板）；接入 rd-digital-agent 分派、rd-plan、tech-review、AGENT 工程纪律、README、S2/S5 白名单；新增 3 条路由用例（R29–R31） |
| 被测模型 | 未采集 |
| 温度 / 采样 | 未采集 |
| 每任务运行次数 | 未采集 |
| judge 模型 | 未采集 |
| 人工复检比例 | 未采集 |
| 评测人 | 未采集 |
| 日期 | 2026-12-25 |

## 为什么以批次声明处置

- 本机未配置无头 agent 采集命令（`AGENT_CMD`），`scripts/run-eval.sh` 不可跑 → **不主张已评测**。
- 本批只做 L1 结构核验 + L2 用例冻结；行为层（L2 回放、L3/L4）登记为待采集。
- 不涉及既有 rd-* 流水线语义变更；新增能力为增量。改到了既有文件：rd-digital-agent 分派树、rd-plan/tech-review 指针、AGENT 工程纪律表、check-structure 白名单。

## L1 核验（已验证）

- `bash scripts/check-structure.sh` → **通过（S1~S8）**
- 新 skill：`kind: capability`，SKILL.md 100 行（≤260）；name 与目录一致；version 在
- 子目录只有 `references/`（允许的资产类型）
- S2 白名单、S5 存在性检查已加 `architecture-design-review`

## L2 路由用例（已冻结，待重跑）

- `evals/cases/routing.md` 追加 R29 / R30 / R31（期望均分派到 `architecture-design-review`）
- 边界：带「把关 / 审查」的架构审查请求仍归 `tech-review`（已有 R9）

## 结论与下一轮 intent

- 合并判定：可合并（结构层已验证；行为分数未采集）
- 下一轮 intent：配置 AGENT_CMD 后重跑 L2 全量（含 R9 与新 R29–R31）；按结果再调分派措辞

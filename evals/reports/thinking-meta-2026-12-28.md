# 批次声明 · 新增 thinking-meta skill · 2026-12-28

> 本文件是**批次声明**（登记结构层核验 + 行为层待采集），不是分数基线。
> 格式参照 `architecture-design-review-2026-12-25.md`：没跑过的不写「通过」。

## 头部信息

| 项 | 值 |
|----|----|
| kit commit | 待本批次合入后回填 |
| 变更摘要 | 新增 `skills/thinking-meta/`：15 条思考元技能 + 元认知，按 3/7/15 分级；接入 S2 白名单、AGENT 思考方式、README、L2 路由 R35–R37；`rd-plan/references/thinking-checklist.md` 改注为引用上位；附 RATIONALE.md |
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

## L1 核验（已验证）

- `bash scripts/check-structure.sh` → 通过（S1~S8）
- 新 skill：`kind: capability`，name 与目录一致，version 存在；子目录无未登记资产
- S2 白名单已加 `thinking-meta`

## L2 路由用例（已冻结，待重跑）

- `evals/cases/routing.md` 追加 R35 / R36 / R37（期望分派到 `thinking-meta`）

## 结论与下一轮 intent

- 合并判定：可合并（结构层已验证；行为分数未采集）
- 下一轮 intent：配置 AGENT_CMD 后重跑 L2 全量（含新 R35–R37）

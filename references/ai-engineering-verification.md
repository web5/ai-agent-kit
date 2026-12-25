---
kind: reference
audience: dual
loads: on-demand
version: 0.1.0
source: 2026-12-25；Lauren Tan《All Code Is Slop (Except Mine)》第 3 层（验证）+ web_system 现有资产盘点
---

# AI 工程实践 · 验证层规范 v0.1

> 配套：[行为规范](./ai-engineering-standard.md)（L0）· [技术栈接入](./ai-engineering-stack-access.md)（L1）
> 这一层回答：**前两层把错误挡掉以后，剩下的那些到底对不对？拿什么证明？**

## 0. 为什么有这一层

信任倒金字塔的第 3 层。Lauren Tan 在分享里说：验证是让 agent 更自主、也让人更信任它的关键；**代码评审已经从看 diff 缩成了看验证产物**——视频、截图、状态图、形式化结果。

她还有一句更具体的：让 agent **自己运行代码**，用它和人一样的调试工具（Chrome DevTools Protocol 之类）。

## 1. 原则

- **证据 > 声称**：没跑过，不写「通过」。
- **可复跑**：证据要有命令和 exit code，别人能重复。
- **看产物，不只看 diff**：review 看的是验证产物 + 是否覆盖了用户可见状态。
- **按风险分层**：不是每个改动都要录屏；但用户可见的改动不能只给一句「我改好了」。
- **没有证据就写「未验证」**：这比编一句「已测试」有用得多。

## 2. 证据分档

| 档 | 形式 | 什么时候要 |
|---|---|---|
| **E0** | 命令 + exit code（typecheck / lint / test 的输出） | 每次代码改动 |
| **E1** | 自动测试：单测 / e2e / 契约测试 | 逻辑、接口、协议有变化 |
| **E2** | 截图 / 录屏 / 状态图 | 用户可见的 UI、交互、状态 |
| **E3** | 属性测试 / 模型检查（TLA+、Lean） / benchmark | 关键不变量、并发、性能 |

## 3. 什么改动要什么证据

| 改动 | 至少要有 |
|---|---|
| 文档 / 格式 | 无（改了错字不算代码） |
| 纯内部逻辑 / 类型 | E0 + 对应的单测（E1） |
| 用户可见 UI / 交互 | E1（e2e/smoke）+ E2（截图或录屏） |
| 状态机 / 跨端 / 多设备 | E2 的 statechart（状态与允许的迁移） |
| 接口 / 契约 | 契约测试（E1）；破坏性变更附消费方清单 |
| 性能 | before / after 的 benchmark（E3） |

## 4. 怎么写证据（交付契约）

- **命令 + exit code**（`pnpm test → exit 0`）
- **期望 vs 实际**（改了什么行为，现在看到什么）
- **产物路径**（截图 / 录像 / statechart 的绝对路径或链接）
- **commit / 环境**（在什么版本、什么环境跑的）
- 没跑过的就写「未验证」——不要「应该没问题」。

## 5. 评审方式（Review behavior and evidence, not only the diff）

- PR 里写清：改了什么 + 用什么证明。
- Reviewer 优先看验证产物：截图、视频、状态图、测试结果，其次才是 diff。
- 缺证据 = 没做完（N1）。
- **不接受**「我看着对」「代码很简单」当证据。

## 6. 可复用资产

- **feature map**：从用户视角列「这个应用有哪些功能 / 按钮」，让「左边那个东西」有共同词汇（web_system 的 `specs/scenario-desktop/index.md` 能力地图是雏形）。
- **可复用 CLI / driver**：让 agent 每次用同一套方式操作应用，可测试、省 token。
- **状态图 statechart**：把「有哪些用户可见状态、允许什么迁移」画出来；一张成功截图看不全。
- **属性测试**（如 Duckbill）/ 模型检查 TLA+ / 证明（Lean）——当「不变量」值得时用。
- 工具：Chrome DevTools Protocol、Playwright、Electron 真窗口 smoke、CUA 走查。

## 7. web_system 现状（2026-12-25 盘点）

| 资产 | 状态 |
|---|---|
| vitest（方寸） | 2143 passed / 5 skipped |
| Playwright `@smoke` | portal + admin |
| 方寸真窗口 smoke | `SCENARIO_SMOKE=1`，nightly 02:30 + workflow_dispatch |
| 走查截图 / 像素 diff | 有（walkthrough-diff） |
| CUA 走查 | 有（手动） |
| nightly 结果 | **80/103**，23 条陈旧探针待修 |
| statechart / 属性测试 / 模型检查 | 未接 |

## 8. 反模式

- 只跑 happy path；截图只截成功态。
- 测试断言空转（`find(...)? .x` 再断言 undefined → 恒真）。
- 用 mock 代替运行时真跑。
- 「我在本地手动点了，没问题」——没命令、没产物。
- screenshot 是旧的（不是这次改动后的）。
- 验证只在本地，没进 CI（N11）。

## 9. 最小接入 checklist

- [ ] 每次改动有 E0 证据（命令 + exit）
- [ ] 用户可见的改动有 E2（截图 / 录屏）或 smoke/e2e
- [ ] 有新加 / 修复的确定性检查（N5）
- [ ] 证据能复跑（给命令 / 路径）
- [ ] 验证在 CI 里跑（至少 nightly 或 PR 门）
- [ ] 没验证的明说「未验证」

## 变更日志

- 2026-12-25 v0.1：首版（证据分档 E0–E3 / 改动类型矩阵 / 评审方式 / web_system 现状）。

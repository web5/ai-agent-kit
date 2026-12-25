---
kind: reference
audience: dual
loads: on-demand
version: 0.1.0
source: 2026-12-25；ISO/IEC 25010 · coupling/cohesion · Connascence · ATAM · fitness functions + 五个参考架构（Grokbot/Dune、VS Code、Slack、Figma、Linear）
---

# AI 工程实践 · 架构合理性评估规范 v0.1

> 配套：[行为规范](./ai-engineering-standard.md)（L0）· [技术栈接入](./ai-engineering-stack-access.md) · [验证层](./ai-engineering-verification.md) · [度量与治理](./ai-engineering-metrics-governance.md)
> 这份回答：**怎么判断一个架构合不合理？拿什么证据？**
> 执行手册：[`skills/architecture-design-review/SKILL.md`](../skills/architecture-design-review/SKILL.md)（设计 / 评估两模式；本文件是判据真源，skill 不复制判据）

## 0. 一句话

**架构好不好，不看它「像不像标准架构」，看它对这套系统要的质量属性，有没有给出可验证的保证。**
只问三件事：**它挡得住什么错、改起来多贵、有没有证据。**

## 1. 先定质量目标，否则没有「合理」

任何架构都是取舍。不写清目标，就会永远有人说「这也是一种设计」。

- 质量属性（ISO/IEC 25010）：可维护性（模块化、可复用、可分析、可修改、可测试）、可靠性、安全、性能、兼容性、可移植性。
- **ATAM 的做法**：质量属性 → 细化 → **场景（可量）** → 优先级 / 难度。
- 先写 5–10 个可量场景，再评价。例：
  - 「新增一个 IPC 通道要改几个文件？channel 拼错什么时候发现？」
  - 「新增一个页面，要改哪？会不会让 App.vue 更长？」
  - 「换掉一个数据源，要改几处？」
  - 「恶意 renderer 能不能拿到文件系统？」

## 2. 评估的 6 个维度

| # | 维度 | 问什么 | 怎么看 | 好的信号 / 坏信号 |
|---|---|---|---|---|
| 1 | **边界与依赖方向** | 谁能调谁？跨边界走什么协议？ | import 图、进程边界、API surface | 单向依赖、越界被 lint/CI 挡 / 任意 import 到处传 |
| 2 | **耦合** | 改一个概念要动几处？ | 扇入扇出、Connascence、变更共现 | 变化局部化 / 改一处牵一片 |
| 3 | **内聚** | 一个模块是不是只做一类事？ | 文件职责、函数数、import 数 | 职责清楚、文件小 / god component |
| 4 | **单一真源** | 同一事实定义了几份？ | 契约 / 常量 / 类型重复处 | 一处定义、别处引用 / 三处手抄 |
| 5 | **复杂度上限** | 新功能默认写哪儿？有没有上限？ | LOC、函数数、v-if、通道数 | 有明确分层与容量 / 默认往同一处塞 |
| 6 | **可验证（fitness）** | 约束能被自动证明吗？ | 测试 / fixture / lint / CI | 违例 exit 1 / 只能靠人记 |

这 6 个维度的来处：耦合 / 内聚（Constantine–Yourdon，Martin 指标）、信息隐藏 / 单一真源、Clean/Hexagonal 的依赖规则、演化式架构的 **fitness function**、ISO 25010 的可维护性。

### 评分口径（每维 0/1/2；**不给总分**）

- **0** = 缺失 / 有反例
- **1** = 有，但靠约定（靠人记）
- **2** = 有，而且自动可证（lint / 测试 / CI 能拦）

评审结论要写「哪一维几分 + 证据」；**平均分会掩盖某维 0 分**。

## 3. 五个参考架构（借模式，不照抄）

| 参考 | 它在解决什么 | 可借什么 | 代价 / 边界 |
|---|---|---|---|
| **Lauren Tan · Grokbot / Dune**（Electron） | 让 agent 在约束里做对的事 | 把框架当**约束系统**：`electron-main` / `electron-renderer` 目录 + 依赖图分析器禁跨边 import；「需 nuance 的 API」（useEffect）在 product code 禁用，只留框架内部；feature map、可复用 CLI、state chart、TLA+ 模型检查、属性测试；codebase 是花园 | 要自己造框架 / DX；小团队成本高；不是所有项目都值得 |
| **VS Code**（Electron） | 不被扩展拖垮的稳定编辑器 | 多进程：main / renderer / **extension host** / shared / pty host；扩展放进独立进程；扩展不能直接影响 UI；activation events 按需加载；进程边界 = 契约 | IPC 成本、调试复杂、内存开销 |
| **Slack desktop 3.0** | 多 workspace、多进程共享状态 | 每 workspace 一个 renderer；跨进程状态用 **Redux actions over IPC**（electron-redux）——main 的 store 是 One True Store；TypeScript 撑大重构；渐进迁移（70% 代码复用）| 跨进程 action 往返的延迟/一致性；先要设计协议 |
| **Figma multiplayer** | 多人同时编辑同一文档 | **server 的 order 是真相**；属性级最后写赢（同对象同属性才冲突）；LiveGraph——schema-based 实时数据库 | 服务器是权威 → 离线能力受限 |
| **Linear delta sync** | 本地优先 + 快速追上 | 本地 DB；每个 workspace 一条 **append-only sync action log**；**checkpoint** + delta sync；按权限 / 订阅过滤 | 规模大了要专用索引（他们换了 turbopuffer） |

### 五个参考的共性（也是「优秀架构」的样子）

1. **边界不靠自觉**：边界写出来（目录名 / 进程 / API），并且有工具检查。
2. **一个真相**：Slack 的 store、Figma 的 server order、Linear 的 log——都说清「谁是权威」。
3. **取舍是明说的**：server-authoritative vs local-first，各有代价；没有免费的午餐。
4. **约束可自动**：能变成 lint / 依赖检查 / 测试的，就不靠人记。
5. **演进是一等公民**：Slack 的渐进迁移、Lauren 的「花园」——存量要被清理，否则会被复制。

## 4. 怎么评（流程）

1. **定目标与场景**：质量属性 → 5–10 个可量场景（ATAM utility tree）。
2. **取证据**：读代码 + 量（LOC、import 数、通道数、重复定义处）+ 读 git / CI。
3. **逐维打分**：6 个维度各 0/1/2，**+ 证据**。
4. **找权衡点**：哪些地方是拿安全性换便利 / 拿速度换一致性？（ATAM 的 sensitivity point / tradeoff / risk）
5. **给建议，并把建议变成 fitness function**：能自动检查的写成 lint / 测试 / CI。
6. **复评**：改完再量一次。

### 场景卡模板

```
场景 S<x> · <一句话>
触发：
期望：<可量、可验证>
度量：<要改几个文件 / 是否编译失败 / 多久?>
现在的证据：<文件 / 命令 / 数字>
```

## 5. 评估的反模式

- **用「技术栈先进」「用了 DDD」当结论**——不量。
- **只看模块图 / 命名，不看依赖**。
- **用 LOC 当唯一标准**——LOC 是信号，不是判据。
- **没有质量目标就开始评**——无法判断取舍。
- **平均分掩盖一个 0 分**。
- **只问「现在能不能跑」，不问「改起来多贵」**。
- **把「重构以后再说」当答案**——债要记账（owner + 到期）。

## 6. 用这套看 fangcun（2026-12-25 结论）

| 维度 | 分 | 证据 |
|---|---|---|
| 边界 / 依赖方向 | 2 | 三进程 + contextIsolation/sandbox + 12-24 补的 boundary lint |
| 耦合 | 0 | App.vue 95 imports / 62 函数；IPC 契约三处手写（connascence of name） |
| 内聚 | 0 | App.vue 1688 行，管导航 / 聊天 / artifact / auth |
| 单一真源 | 0 | preload 1241 行 ↔ schemas 701 ↔ d.ts 888 手动对齐 |
| 复杂度上限 | 0 | 249 channel、preload 1241、main/index 1135 |
| 可验证 | 1 | 有 senderPolicy / 无参通道测试；无全量 parity |
| 质量目标 | 安全边界强 | 数据分级 / writeGuard / netGuard |

**结论：边界合理；耦合 / 内聚 / 单一真源 / 规模不合理。**
详见 `~/AiWorkspace/30-任务产物/2026-12-25-方寸架构合理性评估/方寸架构合理性评估.md`。

## 7. 参考

- Lauren Tan《All Code Is Slop (Except Mine)》AI Engineer CODE 2026 — https://ai.engineer/code/2026/talks/lauren-tan · https://www.youtube.com/watch?v=ZZ19zhYnDKY&t=3662s
- VS Code Extension Host — https://code.visualstudio.com/api/advanced-topics/extension-host
- Electron 进程模型 — https://www.electronjs.org/docs/latest/tutorial/process-model
- Slack: Growing Pains: Migrating Slack's Desktop App to BrowserView — https://slack.engineering/growing-pains-migrating-slacks-desktop-app-to-browserview/
- Figma: How Figma's multiplayer technology works — https://www.figma.com/blog/how-figmas-multiplayer-technology-works/
- Linear: Rebuilding Linear's delta sync read path — https://linear.app/now/rebuilding-delta-sync-read-path
- ISO/IEC 25010 · ATAM (SEI) · Connascence · Building Evolutionary Architectures

## 变更日志

- 2026-12-25 v0.1：首版（质量目标 + 6 维 + 5 个参考架构 + 流程 + 反模式 + fangcun 评分）

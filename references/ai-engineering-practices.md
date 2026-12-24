---
kind: reference
audience: dual
loads: on-demand
version: 1.1.0
source: Lauren Tan《All Code Is Slop (Except Mine)》AI Engineer CODE 2026 + 2026-12 一个 Electron + Vue 3 桌面 App 的接入实战 + 2026-12-24 AiWorkspace 任务类型统计
---

# AI 工程实践：从证据到确定性门禁

> 用途：给一个仓库做「AI 写的代码靠什么保证质量」的系统体检，并把结论做成可执行的改造清单。
> 一句话：高吞吐 coding agent 的前提不是更多提示词，而是把低信任环境逐层改成高信任环境——把每一次纠错变成可执行检查。

## 零、底线：代码任务是默认工程交付，不是可谈判项（2026-12-24）

在 AI 协同里，代码修改、运行验证、交付 diff 是工程工作本身，不是“要不要做”的附加项。范围、优先级、环境准备可以谈；是否真的改代码、是否运行验证、是否交 diff 不能砍。

评估 agent / AGENTS 配置时，也必须包含真实代码改动任务；只评问答、方案或最终文字，会漏掉主要工作形态。

## 一、信任倒金字塔（先投上面两层）

| 层 | 载体 | 优先级 |
|---|---|---|
| 1 · 代码 / 架构 / API / 重构 | 让错误写法写不出来（API 设计、架构边界、重构） | 最高 |
| 2 · 确定性检查 | lint、类型系统、编译器、测试 | 高 |
| 3 · 运行时 / 形式化验证 | smoke、截图/录屏/状态图、属性测试 | 中 |
| 4 · 自然语言规则 | rules / skills / AGENTS.md | 最后 |

越往上层越可复现、越不依赖 agent 自觉。**规则放最后**：规则写到最后不是因为不重要，而是因为它管不住规模化产出。

## 二、七条做法

1. **先清点静态覆盖**：lint / 类型检查是否真的覆盖目标 app？CI 是否真的在跑？"有脚本" ≠ "在跑"。
2. **让错误写法不可达**：禁用易出错的 API（按技术栈映射：React `useEffect` ↔ Vue 原始 timer / 散落 `watch` 副作用），用目录与依赖规则表达边界。
3. **每次纠错 → 确定性检查**：写进 AGENTS.md 是最后选择；优先 lint 规则 / 类型约束 / 测试 / API 重设计。
4. **代码库是花园**：反模式与死代码会被 agent 当既有规范复制并放大；清存量，否则新代码继续模仿。
5. **注释是逃生通道（条件适用）**：注释解释"为什么只能这么写"会把权宜修复合法化；能用 lint 诊断 / 类型 / 设计消除的，不靠注释。
6. **让 agent 自己验证**：给运行时证据（截图/录屏/状态图/trace）、功能地图、可复用 CLI/驱动；验证花掉大部分 token 是正常的。
7. **先内环再外环**：编辑—验证闭环不稳时，先别加并行与自动合并。

## 三、执行流程：审计 → 门禁 → 路由

### S1 证据先行（不改代码）

逐项实测，先跑再写：

- **lint 覆盖**：目标 app 是否在 ESLint 的 `FRONTEND_APPS` / `files` 里？拿一个源文件试跑 `eslint <file>` 看是否出现 `File ignored`。
- **类型覆盖**：`typecheck` 脚本跑的是什么？`tsconfig.json` 的 `include` 覆盖哪些目录？`.vue` / renderer 是否被 `exclude`？`build` 是否做类型检查（很多 bundler 只转译）？
- **CI 自动性**：改动包时是否自动跑 build / test / typecheck / lint？"有脚本"的包才会跑，会让没脚本的 app 静默跳过。
- **运行时验证**：headless smoke / 截图 diff / CUA 是否在 CI？还是只在本地手动？
- **资产**：测试文件数、规格数、已有门禁（红线、体量、规格）。
- **输出**：证据表 + 缺口清单（按倒金字塔排序），每条带可复现命令或代码位置。

### S2 按「真问题 > 死代码」修

- 类型错误分类：`TS6133` 未使用声明/导入 → 删死代码；`TS2322/TS2345/TS2339` → 补类型或修 API 契约；`TS2304` → 真 bug。
- 不靠 `any` / `eslint-disable` 消音；每个豁免都要写清原因，并登记成 P1 欠账。
- 每次修复要区分「等价修复」与「行为修复」；行为修复单独标注。

### S3 纠错变检查

每类错误映射到最上层可行的载体：

- 可用 lint 表达的 → 规则
- 可用类型表达的 → tsconfig 严格项
- 可用设计消除的 → API / 边界规则
- 可用运行时证明的 → 测试 / smoke

存量策略：**无历史包袱时立即生效**（新体系起步为空、不留 baseline）；有存量时用"水位只降不升"或 baseline ratchet，但不允许静默跳过新违规。

### S4 单入口 + 自动执行

- 一个入口命令（例：`npm run check:<app>`），把 typecheck + lint 串起来。
- 接进 CI（有脚本就跑，不靠人记得）；失败信息指路。
- 本地 hook 只是快反馈，最终契约是 CI。

### S5 一行路由（最后写）

- AGENTS / 速查卡只写一行：「任务类型 → 必跑命令」；不写第二份方法论。
- **"保证 AI 优先用沉淀"的三层机制**（按强度）：
  1. 自动跑（CI / hook / package script）——唯一能"保证"的层；
  2. 单入口（只留一条路）——降低选择成本；
  3. 软路由（AGENTS / 速查卡一行）——解决可发现性，不解决执行力。

## 四、不要照搬

- **不要禁 99% 注释**：若注释是 spec 契约 / JSDoc，删掉会丢"为什么"；该禁的是"为绕过根因辩护"的注释与 TODO 堆积。
- **不要禁 useEffect**：React 特有；Vue 的等价痛点是原始 timer / 散落 watch 副作用，做法是收口到 composable + lint 白名单。
- **不要把 3000 PR / 0.5% revert 当 KPI**：那是别人高信任环境下的结果，不是接入目标。
- **不要在确定层覆盖之前扩大自动合并**：先补 lint / 类型进 CI，再谈扩张。
- **不要用"写一份新规范"替代检查**。

## 五、验收方式

- 证据必须可复跑：给命令与 exit code。
- 没跑过的不写"通过"。
- 违规夹具（最小反例）必须真的被拦：临时文件 / stdin，exit 1。
- 一个 bug 的类型：先有复现（测试或夹具），再有修复。

## 六、审计时优先找的反模式

- lint 列表漏了某个 app；typecheck 不含 renderer / `.vue`；build 只做转译不做类型检查。
- CI 只跑单测不跑局部 typecheck / lint；新增了脚本但没有接进 CI。
- 用注释 / AGENTS 规则解释残留问题，而没有 lint / 类型 / 测试兜底。
- 测试断言空转（`find(不存在的 role)?.x` 再断言 undefined）。
- 模板字符串里的正则被转义吃掉（CDP 脚本类坑）。
- 大量 `eslint-disable` / `any` 而无欠账记录。
- 「历史包袱」被当成不加门禁的理由。

## 七、实战案例（脱敏）

一个 Electron + Vue 3 桌面 App：ESLint 列表漏掉该 app（`File ignored`，0 覆盖）；`typecheck` 的 `tsconfig.json` 没 include renderer、`vue-tsc` 已装未用；CI 按包跑 build/test/typecheck/lint，缺脚本的项静默跳过。

接入后：

- lint：35 error / 109 warning → **0 error / 26 warning（水位 26，只降不升）**；根水位 354（含新增 app 的 26）。
- renderer 类型：**118 error → 0**；其中修掉若干真 bug：模板里的 `localStorage` 被编成组件实例属性并被空 catch 吞掉、未定义变量、MouseEvent 被当参数传入、CDP 脚本字符串里的 `\s`/`\d` 被模板字符串吃掉、测试空断言。
- 边界规则：renderer ↛ main/preload、main ↛ renderer（测试放行）、preload ↛ main/renderer，夹具实测报 error。
- 验证：unit tests + build + typecheck + lint + 规格门禁 + 边界夹具；单入口 `npm run check:<app>`。
- 一处取舍：11 处 `v-model` 直接改 props → 改为 prop 只读 + `update:form` 事件链，**不留 eslint 豁免**。

## 八、检查清单（可复制）

- [ ] 目标 app 在 lint 范围（`eslint <file>` 不出现 ignored）
- [ ] typecheck 覆盖 renderer/UI（`tsconfig` include + `build` 是否类型检查）
- [ ] CI：改动包自动跑 build/test/typecheck/lint
- [ ] 边界规则（进程边界 / 依赖方向）可执行
- [ ] 违规夹具能 exit 1
- [ ] 单入口命令存在
- [ ] 路由一行（AGENTS / 速查卡）
- [ ] 每个豁免 / 水位有记录与下降计划

## 参考

- Lauren Tan《All Code Is Slop (Except Mine)》，AI Engineer CODE 2026：<https://www.youtube.com/watch?v=O_zcc6Xl12g>
- 本仓库流程：`skills/rd-*`；产出纪律：`references/code-discipline.md`

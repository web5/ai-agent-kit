---
kind: reference
audience: dual
loads: on-demand
version: 0.1.0
source: 2026-12-25；web_system AI 工程实践落地（方寸样板，2026-12-24~25 审计/落地）+ Lauren Tan 信任倒金字塔
---

# AI 工程实践 · 技术栈接入规范 v0.1

> 配套：[行为规范](./ai-engineering-standard.md)（L0）· [方法](./ai-engineering-practices.md)（How）· [技术方案样例](../../../web_system/docs/development/ai-engineering-practices.md)（web_system 落地）
> 这份规范回答：**某一种技术栈，具体要接什么、命令叫什么、CI 接哪、夹具怎么造。**

## 0. 怎么用

1. 找你的栈（下面五选一）。
2. 照 7 段逐项过：**适用判定 → 必配检查 → 单入口 → CI 接入点 → 水位 / 基线 → 违规夹具 → 反模式 / 豁免**。
3. 每一条都要有**锚点**（文件 / 命令 / CI step）。没有锚点不算接入。
4. 新 app 先按 L0 行为规范 N2–N4 接入；已上线的 app 拿同一张清单补。

> 「必配」= MUST（违反要返工）；「建议」= SHOULD。每条后面的 N# 是 [行为规范](./ai-engineering-standard.md) 的条款号。

---

## 1. Electron + Vue 3 桌面（样本：web_system / fangcun）

### 1.1 适用判定

Electron 主进程 + preload + Vue 3 renderer（含 `.vue`），用 electron-vite 或同类打包。

### 1.2 必配检查

| 项 | 判据（锚点） | 依据 |
|---|---|---|
| node 类型 | `tsc --noEmit` 覆盖 main / preload / shared | N2 |
| renderer 类型 | `tsconfig.web.json` include `src/renderer` + `src/shared` + `src/preload`；`vue-tsc --noEmit -p tsconfig.web.json` | N2 |
| 合进 typecheck | `typecheck` = `tsc --noEmit && vue-tsc --noEmit -p tsconfig.web.json` | N2/N4 |
| lint 覆盖 | `eslint.config.mjs` 的 `FRONTEND_APPS` 含该 app（否则 `File ignored`） | N2 |
| 进程边界 | `no-restricted-imports`：renderer ↛ main/preload；main ↛ renderer（测试放行）；preload ↛ main/renderer | N2 |
| 测试 | vitest 覆盖 main / renderer / shared | N2 |
| build | electron-vite build 只转译，**不算类型检查**；typecheck 是独立的一步 | N3 |
| 单入口 | `npm run check:<app>` = typecheck + lint:ci | N4 |
| lint 水位 | `lint:ci --max-warnings <N>`（只降不升），root 另有全量水位 | N10 |
| timer 收口 | renderer 的原始 timer 只能出现在一个模块（如 `rendererTimer.ts`）；门禁计数 vs 基线 | N5/N10 |
| 运行时 | 真窗口 smoke：`SCENARIO_SMOKE=1`；xvfb（Linux CI）；nightly workflow | N12 |

### 1.3 单入口模板

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit && vue-tsc --noEmit -p tsconfig.web.json",
    "lint:ci": "eslint src --max-warnings <N>",
    "check:<app>": "npm --prefix apps/<app> run typecheck && npm --prefix apps/<app> run lint:ci"
  }
}
```

### 1.4 CI 接入点

- `quality-gate` → `changed-packages`：`changed-packages.sh <base> --lint` 跑 build / test / lint；install 之前先跑轻量静态门（timer、文件体量、wiring guard）。
- 同 job 的最后一步：root `pnpm lint:ci`（全量 warning 水位）。
- nightly：`<app>-smoke.yml`（02:30 + workflow_dispatch）。
- 接线守卫：`npm run check:ai-practices`（17 项，拆掉任一接线 → CI 红）。

### 1.5 水位 / 基线

- ESLint warning 水位（app 级 `--max-warnings N` + root 全量水位，两个数都是只降不升）。
- 文件体量基线（`.vue` 800 / `.ts` 1000 之类的阈值）。
- timer 基线（当前 0）。
- 上调必须同 PR 写理由；`--update-baseline` 是显式动作，不许静默。

### 1.6 违规夹具

- 把 `tsconfig.web.json` 的 `src/renderer` 删掉 → `vue-tsc` 必须失败。
- renderer 里 `import` main 的模块 → ESLint boundary 必须报 error。
- 新写一个 `setTimeout` → timer 门禁必须失败。
- 空断言（`role === '...'` 恒 false）→ 类型检查/评审能抓。

### 1.7 反模式 / 豁免

- 「`tsc --noEmit` 通过了」但 renderer 没查（tsconfig 里 exclude `*.vue`）。
- 「build 成功」当成类型对（electron-vite 只转译）。
- ESLint 的 `FRONTEND_APPS` 漏了 app，跑出来是 `File ignored`。
- 为 props mutation 加 eslint 豁免（正解：prop 只读 + `update:form` 链）。
- 用注释解释 workaround（注释无法执行，反而成了下一个 agent 的通行证）。

---

## 2. Vue 3 SPA（portal / admin / shell / deploy-console）

### 2.1 适用判定

Vue 3 + Vite 的 web 前端 app；走 gateway 的微前端。

### 2.2 必配检查

| 项 | 判据（锚点） | 依据 |
|---|---|---|
| lint 覆盖 | `eslint.config.mjs` 的 `FRONTEND_APPS` 含该 app；`lint:ci` 带 `--max-warnings` | N2 |
| 类型检查 | `vue-tsc --noEmit`（`type-check` 脚本存在且进 typecheck） | N2 |
| 构建 | `vite build`（或 build script）；与类型检查分开 | N3 |
| 测试 | `test` 脚本存在（jest / vitest） | N2 |
| e2e | Playwright `@smoke`（portal + admin 共享 smoke project） | N12 |
| UI 门 | 原型 / 设计评审凭证（如 web_system 的 R10/R11） | — |
| 单入口 | `npm run check:<app>` = typecheck + lint:ci（+ test） | N4 |
| 水位 | `lint:ci --max-warnings <N>`；全量 root 水位 | N10 |

### 2.3 单入口模板

```json
{
  "scripts": {
    "type-check": "vue-tsc --noEmit -p tsconfig.app.json",
    "lint:ci": "eslint src --max-warnings <N>",
    "check:<app>": "npm --prefix apps/<app> run type-check && npm --prefix apps/<app> run lint:ci"
  }
}
```

### 2.4 CI 接入点

- `quality-gate` → changed-packages 的 build / test / lint；root `lint:ci`。
- `quality-gate` → `e2e-smoke`：portal + admin 的 Playwright `@smoke`。
- UI 变更另有原型 / D2 设计评审门。

### 2.5 水位 / 基线

同 Electron + Vue：`--max-warnings` 水位；文件体量基线；必要时 e2e 选例清单。

### 2.6 违规夹具

- 改 `tsconfig.app.json` 的 include 不含某目录 → `vue-tsc` 必须失败。
- `FRONTEND_APPS` 去掉 app → 必须被 wiring guard 点名（当前 web_system 的守卫钉的是 fangcun，其他 app 接入时同步把该 app 加进清单）。

### 2.7 反模式 / 豁免

- 有 build 没 typecheck；有 lint 没 `lint:ci`。
- 没有 test 脚本 → `changed-packages.sh` 静默跳过（N9 的 fail-closed）。
- UI 改动只给截图，不给原型/评审凭证。

> web_system 现状（12-25）：admin 有 jest + type-check；portal / shell / deploy-console **没有 test 脚本**；typecheck 覆盖待审计。这条只描述现状，不作为「可以不做」的理由。

---

## 3. 微信小程序（kedou-ai-minigram / dachengzi-minigram / mini-app）

### 3.1 适用判定

微信小程序（`app.json` + 页面 `.wxml/.wxss`），走小程序发布。

### 3.2 必配检查

| 项 | 判据（锚点） | 依据 |
|---|---|---|
| 类型检查 | `typecheck` 脚本存在 | N2 |
| 单测 | `test` 脚本（jest） | N2 |
| e2e | `test:e2e` / `test:e2e:strict` | N12 |
| lint | 进 ESLint 覆盖（当前未进 → 待接） | N2 |
| UI 门 | 品牌端原型 / 设计评审门 | — |
| 单入口 | `npm run check:<app>` | N4 |

### 3.3 单入口模板

`"check:<app>": "npm --prefix apps/<app> run typecheck && npm --prefix apps/<app> run test"`

### 3.4 CI 接入点

- `quality-gate` → changed-packages 的 build / test；e2e 走 `test:e2e:strict`（若接入 CI）。
- 小程序发布走 `miniprogram/release-runbook.md`（不在此规范内）。

### 3.5 水位 / 基线

`lint:ci --max-warnings`（接入后）；测试用例数只增不减（建议）；e2e 严格档用例清单。

### 3.6 违规夹具

- `test:e2e:strict` 只跑 `@smoke` 子集时会漏页面 → 补 fixture。
- 类型检查脚本缺失 → 必须能证明「改错就红」。

### 3.7 反模式 / 豁免

- 有 test 但进不了 CI（有脚本≠在跑）。
- 小程序的 lint 不在 root 的 `FRONTEND_APPS`（web_system 现状：未进）。
- 小程序审核/发布流程 ≠ 代码门禁，别混。

---

## 4. NestJS 服务（servers/* 12 个）

### 4.1 适用判定

NestJS + TypeORM 的后端微服务（gateway / auth-service / user-service 等）。

### 4.2 必配检查

| 项 | 判据（锚点） | 依据 |
|---|---|---|
| 编译 | `build`（nest build）通过 | N3 |
| 单测 | `test`（jest） | N2 |
| lint | `lint:ci`（eslint）存在且带水位 | N2 |
| 契约门 | 对外接口 / SSE 契约（R13 / R15 / R16） | — |
| 迁移 | 有 migration 的变更按迁移门 | — |
| 单入口 | `check:<svc>` = build + lint:ci + test | N4 |

### 4.3 单入口模板

`"check:<svc>": "npm --prefix servers/<svc> run build && npm --prefix servers/<svc> run lint:ci && npm --prefix servers/<svc> run test"`

### 4.4 CI 接入点

`quality-gate` → changed-packages：`changed-packages.sh <base> --lint` 按包跑 build/test/lint；**包里没有脚本 → 静默跳过**，属于 N9 的 fail-closed 缺口。

### 4.5 水位 / 基线

lint warning 水位；测试通过数；接口契约清单；迁移快照。

### 4.6 违规夹具

- 新增对外接口未有评审凭证 → R15。
- 改 SSE 事件联合类型而不改消费方 → R16。
- 缺 `lint:ci` → 需要 guard 点名（现状缺口）。

### 4.7 反模式 / 豁免

- 12 个服务脚本不一致：有 lint:ci 的只有 auth-service / gateway / todo-service / user-service / mcp-gateway；content-hub / system-service / upload-service / ai-agent / ai-service / deploy-console 没有 lint；knowledge-service 没有 test。
- typecheck 不等于 `build`：build 通过只能说明 tsc 编译过。
- 「有脚本才跑」的隐式 skip。

---

## 5. 共享包（packages/* 13 个）

### 5.1 适用判定

工作区内的 TS 库 / Vue UI 组件包 / 契约包（types / shared / ui / agent-core / agent-message / chart-core / scenario-core / collab-core / mcp-core / kedou-agent / shell-loader / chart-sdk / mp-e2e）。

### 5.2 必配检查

| 项 | 判据（锚点） | 依据 |
|---|---|---|
| build | 包内 `build` 脚本 | N3 |
| test | 包内 `test` 脚本（有行为的包） | N2 |
| 导出检查 | 公共入口导出检查（如 `check:agent-core-exports`） | N1 |
| 契约 | SSE 契约一致（R16）；kit 同源（R12） | — |
| 单入口 | 纳入 changed-packages（按包 build/test） | N4 |

### 5.3 单入口模板

`"check:<pkg>": "npm --prefix packages/<pkg> run build && npm --prefix packages/<pkg> run test"`

### 5.4 CI 接入点

`quality-gate` → changed-packages（按依赖图选择子包）；跨包契约门。

### 5.5 水位 / 基线

类型导出数 / 包体积（有就设）；契约不一致数 (0)。

### 5.6 违规夹具

- 删除一个导出、不更新消费方 → `check:agent-core-exports` 报错。
- SSE 契约两侧不一致 → R16 夹具。

### 5.7 反模式 / 豁免

- 「公共包可以随便改」：消费方多，单点破坏面大。
- 改了 contract 却不同 PR 更新消费方。

---

## 6. 跨栈 checklist（开工前 60 秒）

- [ ] 我这个 app 在 lint 范围（`eslint <file>` 不是 `File ignored`）
- [ ] `typecheck` 覆盖 `.vue` / renderer（不是只有 `tsc --noEmit`）
- [ ] CI 自动跑 build / test / typecheck / lint
- [ ] 单入口 `npm run check:<app>`
- [ ] lint warning 水位 + 相关基线存在，且只降不升
- [ ] 违规夹具能 exit 1（`--test` 里有）
- [ ] 运行时验证（smoke / e2e）有入口
- [ ] 接线有守卫（拆掉会红）

## 变更日志

- 2026-12-25 v0.1：首版（5 栈 + 跨栈 checklist；样本：web_system 方寸）。

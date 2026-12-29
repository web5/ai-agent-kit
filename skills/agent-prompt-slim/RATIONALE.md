---
reviewed-at-version: 0.1.0
---

# 为什么这样给 Agent 提示词瘦身

## 要解决的问题

Agent 不是突然变笨。它每轮要读的常驻提示词、规则和技能描述会越攒越多，真正要做的事被旧规则盖住。这个 skill 只做一件事：把常驻提示词减到必要项，并确认减完没有变差。

## 为什么范围更窄

上游 no-prose 默认审计全仓 agent-facing 文件；本 skill 默认只处理根 `AGENTS.md`。原因是根文件每轮全文注入，是上下文膨胀最直接的一处；其它文档按需加载，先不扩大范围，避免把一次维护变成全仓改写。

## 为什么手动触发

这个流程会删文字、改检查、跑多组评测，成本和风险都高于普通任务。默认不自动加载，避免在普通对话里误触发；由用户点名 `/agent-prompt-slim` 或明确要求时使用。

## 为什么先转检查再删

把一个失败模式写进文字，只在下一次被记得时才可能生效；转成 test、类型检查、lint 或门禁，才是可重复的约束。但前提是检查真的会在违规上失败，所以每条新检查都要先在真实违规上验证。

## 为什么保护运行、安全和权限规则

这些规则可能暂时没有机器检查，但删错会造成不可逆后果。先补检查并验证，再删文字；不能为了字少拿安全规则冒险。

## 为什么盲测要预注册

如果先看结果再决定门槛，很难分清“真的没变差”还是“这次只是没测出来”。预注册组别、样本数和门槛；隔离运行；审计有没有读错版本；评审尽量用不同厂商的模型。

## 与 no-prose 的关系

方法来源是 Lauren Tan（@poteto）的 no-prose / pstack：

- https://github.com/cursor/plugins/blob/main/pstack/skills/no-prose/SKILL.md
- https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/eval.md
- https://github.com/cursor/plugins/blob/main/pstack/skills/principle-encode-lessons-in-structure/SKILL.md

本 skill 是本地适配，不是上游原文。和上游的差异：

- 默认只处理根 `AGENTS.md`，不覆盖全仓 agent-facing 文件；
- 中间组称“候选版”，不是上游的 `domain-only`；
- 手动触发，不改成一进入任务就自动运行。

## 历史

- 第一轮（13,350 → 2,019）用的是另一套内部审计方案：按“常驻/按需/应删”切分，再用固定场景回放；不是 no-prose。
- 第二轮（2,733 → 2,596）才按 no-prose 做：盘点分类、先转检查、预注册盲测、按门槛裁剪。
- 本 skill 依据第二轮，不把第一轮写成 no-prose。

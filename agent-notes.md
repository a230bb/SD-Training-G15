# agent-notes · 每人一份

> 按轮追加，不覆盖上一轮。每人三段（或各占一节），署名齐全。

---

## 第 2 轮 · 李天宇

1. **我让 agent 做了什么**：按已签字的第 2 轮闸门（AC-1.1、AC-1.2、AC-2.1、AC-2.2、AC-2.3）搭骨架、写 Course/Enrollment 实体、写验收与单元测试并跑到红→绿→变异。
2. **它错在哪**：一是 AC-1.2 的测试 `it` 写到了 `tests/course.test.ts:25`，与已签字闸门里写的 `:24` 差一行；二是 `src/app.ts` 的 GET /courses 残留了未使用的 `request` 参数，lint 报 TS6133。
3. **我怎么发现的**：写完测试先 `grep -n "@ac"` 对行号，发现差一行，删空行对齐到 `tests/course.test.ts:24`；跑 `pnpm verify` 时 lint 报错 `src/app.ts(25,30): error TS6133`，删掉参数后变绿。（证据：`tests/course.test.ts:24`、`docs/iter-02/evidence.md`、trace `2026-12-30T15:18`）

---

## 第 2 轮 · 安彬彬

1. **我让 agent 做了什么**：让 WorkBuddy 做 iter-02 接手同步与门禁检查——切 `iter-02`、`pnpm install`、`pnpm verify`、读 gate/evidence/acceptance/code-map，并跑 `gate-check / plan-check / ac-coverage --iter 2`。
2. **它错在哪**：它没先查 `origin/main` 和 `docs/grill/_sessions.md`，就让我去 pi 里重跑 `/topic`——队友 12-30 15:00 已提交 needs 记录和 PRD；我那次 `/topic` 还把队友消息贴进了会话，记录被污染。
3. **我怎么发现的**：队友提醒“昨天已经做过了”→ 回看 `docs/grill/_sessions.md` 发现 12-28 topic、12-30 needs 都已登记 → 删掉作废的 `group-15-topic-20261230-1526.md`，以后开工先做“三查”（`git log origin/main`、`.grill.json`、`_sessions.md`）。（证据：`docs/grill/_sessions.md`、`docs/iter-02/acceptance-record.md`）

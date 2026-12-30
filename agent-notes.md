# agent-notes · 每人一份

> 按轮追加，不覆盖上一轮。每人三段（或各占一节），署名齐全。

---

## 第 2 轮 · 李天宇

1. **我让 agent 做了什么**：按已签字的第 2 轮闸门（AC-1.1、AC-1.2、AC-2.1、AC-2.2、AC-2.3）搭骨架、写 Course/Enrollment 实体、写验收与单元测试并跑到红→绿→变异。
2. **它错在哪**：一是 AC-1.2 的测试 `it` 写到了 `tests/course.test.ts:25`，与已签字闸门里写的 `:24` 差一行；二是 `src/app.ts` 的 GET /courses 残留了未使用的 `request` 参数，lint 报 TS6133。
3. **我怎么发现的**：写完测试先 `grep -n "@ac"` 对行号，发现差一行，删空行对齐到 `tests/course.test.ts:24`；跑 `pnpm verify` 时 lint 报错 `src/app.ts(25,30): error TS6133`，删掉参数后变绿。（证据：`tests/course.test.ts:24`、`docs/iter-02/evidence.md`、trace `2026-12-30T15:18`）

---

## 第 2 轮 · 安彬彬

（由安彬彬本人填写：1. 我让 agent 做了什么 2. 它错在哪 3. 我怎么发现的）

# agent-notes · 每人一份

> 按轮追加，不覆盖上一轮。每人三段（或各占一节），署名齐全。

---

## 第 2 轮 · 李天宇

1. **我让 agent 做了什么**：按已签字的第 2 轮闸门（AC-1.1、AC-1.2、AC-2.1、AC-2.2、AC-2.3）搭骨架、写 Course/Enrollment 实体、写验收与单元测试并跑到红→绿→变异。
2. **它错在哪**：一是 AC-1.2 的测试 `it` 写到了 `tests/course.test.ts:25`，与已签字闸门里写的 `:24` 差一行；二是 `src/app.ts` 的 GET /courses 残留了未使用的 `request` 参数，lint 报 TS6133。
3. **我怎么发现的**：写完测试先 `grep -n "@ac"` 对行号，发现差一行，删空行对齐到 `tests/course.test.ts:24`；跑 `pnpm verify` 时 lint 报错 `src/app.ts(25,30): error TS6133`，删掉参数后变绿。（证据：`tests/course.test.ts:24`、`docs/iter-02/evidence.md`、trace `2026-12-30T15:18`）

---

## 第 2 轮 · 安彬彬

1. **我让 agent 做了什么**：让 agent 按我在学校选课的真实痛点（系统拥挤、多人抢同一门课、退选补选）起草 `docs/选题说明.md`；在 PR #1 点 Create a merge commit 合并（`1d860ee`）；之后按李天宇（判据岗）给的步骤在 GitHub 网页建 `main-protection` 分支保护；并配好自己的 Pi 环境（装 Pi、配模型 key、Git Bash + Windows Terminal、设 `REPO` 环境变量）。（证据：`docs/选题说明.md`、commit `85b2c4e` 2026-12-30 14:14；merge commit `1d860ee` 2026-12-30 15:54，merged_by `a230bb`）
2. **它错在哪**：第一次点 Confirm merge 弹 “Unable to perform this operation…”，刷新重试才成功；建分支保护时把 required check 的 `verify` 拼成 `verfify`（agent 给的指引没提醒核对拼写，我照抄了）；配环境时 npm 源不通、Pi 窗口闪退。
3. **我怎么发现的**：merge 弹错后刷新重试成功，PR 页面显示 Merged、main 为 `1d860ee`；`verfify` 是李天宇用 GitHub API 查 `rules/branches/main` 发现后告诉我的，我在 Rulesets → main-protection → Edit 里删掉、搜索加回 `verify`，他再查 API 确认 gate/plan/verify（ruleset_id 30874376）；npm 源换 npmmirror、窗口闪退改用 Windows Terminal 解决，Pi 现已正常使用。（证据：GitHub API `GET /repos/a230bb/SD-Training-G15/rules/branches/main`；`docs/iter-02/acceptance-record.md` 署名行）

---

## 第 3 轮 · 李天宇

1. **我让 agent 做了什么**：让 agent 在 iter-03 担任集成+门禁岗：拉取 `origin/iter-03`（`715275c`）核对闸门签字与产物，跑 `gate-check`、`pnpm verify`、`ac-coverage --iter 3`、`spot-check --iter 3`，起草 `docs/iter-03/retro.md`、`peer-review.md`（待互验空模板）与 `code-map.md` 的 iter-03 行，`publish.mjs 3` 推 `c531ccb`，开 PR #4、CI 三闸绿后点 Merge commit（`c0214bc`）。
2. **它错在哪**：一是给我起稿的判据岗提示词把我本机的仓库路径写成 `D:\PythonProjects\神经网络实训\SD-Training-G15`（安彬彬本机是 `D:\作业\实训项目\SD-Training-G15`），main 版本停在 `1d860ee`（实际已到 `5f4a321`），还漏了 Pi 的 `/gate 3` 步骤；二是第一次开 PR 时把带中文的 JSON 直接放进 `curl -d` 命令行，GitHub 返回 `Problems parsing JSON`。
3. **我怎么发现的**：安彬彬回消息逐条列出三处更正，我用 GitHub API 查 `commits`/`pulls` 确认 main 已到 `5f4a321`（PR #2、#3 已合并）后按更正重发提示词；开 PR 看到报错原文后把 payload 写进 `.tmp/pr.json` 再用 `--data-binary @文件` 提交，返回 PR #4。（证据：PR #4、Merge commit `c0214bc`、`docs/iter-03/spot-check-2026-12-31-011955-6yp9.md`、`docs/iter-03/retro.md`）

---

## 第 3 轮 · 安彬彬

（由安彬彬本人填写：1. 我让 agent 做了什么 2. 它错在哪 3. 我怎么发现的）

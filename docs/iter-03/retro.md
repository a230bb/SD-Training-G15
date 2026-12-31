# retro.md · 第 3 轮复盘

## 第 3 轮（2026-12-31）

- **卡在哪 / 怎么解**：闸门 A1 把三条验收测试的起始行写死为 `tests/drop.test.ts:22 / :46 / :68`，签字后 A 区一行不能改；写测试时只能在 `it` 之间增删空行把行号对齐到 A 区（文件里因此多出几段空行）。另：判据岗本地不跑 `ac-coverage`，由集成+门禁岗拉 `origin/iter-03`（`715275c`）后复跑 `ac-coverage --iter 3` 全过；拉代码时 `git fetch` 走默认 HTTP/2 报 `Recv failure: Connection was reset`，改用 `git -c http.version=HTTP/1.1 fetch origin main iter-03` 成功。（证据：`tests/drop.test.ts:22`、`:46`、`:68`，`docs/iter-03/evidence.md`，trace `2026-12-31T00:38` / `01:01` / `01:19`）

- **代价**：本轮只做「退课与候补自动补位」3 条 AC（AC-3.1、AC-3.2、AC-3.3）；重复选课（AC-2.4）、权限边界（AC-4.1、AC-4.2）、关闭选课（AC-6.1）排到 iter-05，并发一致性（AC-5.1、AC-5.2）排到 iter-06。不砍的话半天内要同时做权限 + 课程状态 + 并发三类规则，红→绿→变异的证据无法逐条留全。

- **下轮候选**：权限边界与课程状态规则（AC-1.3、AC-2.4、AC-6.1、AC-4.1、AC-4.2），已排在 `docs/整体迭代计划.md` 迭代 3（iter-05）。

<!-- 可选，最多一条：第 2 轮与第 3 轮都出现"闸门 A1 写死测试行号 → 写完测试再对齐"的卡点
- **该写进规则**：建议条目「闸门 A1 写测试行号时留出余量，或在签字前先数好 `it` 之间的空行；签字后只靠增删空行对齐、不改 A 区」，依据：第 2 轮（`tests/course.test.ts:24`）与第 3 轮（`tests/drop.test.ts:22/46/68`）都出现（证据：两轮 `docs/iter-02/retro.md`、`docs/iter-03/retro.md`）
-->

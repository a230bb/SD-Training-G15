# 验收记录 · 第 3 轮

## 第 3 轮（2026-12-31）

| 验收标准 | 判定条件（抄闸门 A1 一句话） | 负责人 | 证据（测试文件 / 命令输出 / 提交） | 判定 | 验收员 |
|---|---|---|---|---|---|
| AC-3.1 | bob 退课 → 200 `{status:"dropped"}`；bob 状态 dropped、alice 状态 enrolled，enrolledCount=1、waitlist=["carol"] | 安彬彬 | `tests/drop.test.ts:22`；`docs/iter-03/evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |
| AC-3.2 | alice（候补）、carol（无记录）退课 → 均 409 “只能退已选课程”，仍 waitlisted、enrolledCount=1、waitlist=["alice"]、carol 无记录 | 安彬彬 | `tests/drop.test.ts:46`；`docs/iter-03/evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |
| AC-3.3 | bob 退课后：已选 8 门的 alice 置 expired 移出队列，carol 顺延转 enrolled，enrolledCount=1、waitlist=[] | 安彬彬 | `tests/drop.test.ts:68`；`docs/iter-03/evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |

> 判定为小组自检结果；验收员（另一组）到场互验后补签。未做的 AC 不计入本表。

---

## 未通过 / 阻断项

| 验收标准 | 为什么未通过 | 属阻断吗 | 处置（修 / 记入 retro 下轮候选） |
|---|---|---|---|
| （无） | | □是 □否 | |

---

## 本轮覆盖自检

- [x] 闸门 A 区每条 AC 都出现在本表（3 条：AC-3.1 / 3.2 / 3.3）
- [x] 每条的证据指向真实文件 / 命令输出（`tests/drop.test.ts`、`docs/iter-03/evidence.md` 红/绿/变异原文）
- [x] `node tools/ac-coverage.mjs --iter 3` 全绿（3 条 AC 有测试、红绿证据齐、本轮有变异记录）——集成+门禁岗李天宇 2026-12-31 复跑确认
- [x] 负责人列两人都有 —— 判据岗安彬彬主责 3 条；集成+门禁岗李天宇负责 publish、ac-coverage、spot-check、开 PR、合并与 retro/peer-review

> 集成+门禁岗（验收与合并）：李天宇　2026-12-31（PR #4，CI gate/plan/verify 全绿，Merge commit c0214bc）

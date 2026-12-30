# 验收记录 · 第 2 轮

## 第 2 轮（2026-12-30）

| 验收标准 | 判定条件（抄闸门 A1 一句话） | 负责人 | 证据（测试文件 / 命令输出 / 提交） | 判定 | 验收员 |
|---|---|---|---|---|---|
| AC-1.1 | admin POST /courses {name:"数据结构",capacity:30} → 201 {status:"open"}，GET /courses 列表长度 1 | 李天宇 | `tests/course.test.ts:13`；`docs/iter-02/evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |
| AC-1.2 | capacity=0/-1/301/1.5 → 400 “容量必须为 1 到 300 之间的整数”，列表仍空 | 李天宇 | `tests/course.test.ts:24`；`evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |
| AC-2.1 | bob 已选 1/30，alice enroll → 201 {status:"enrolled"}，enrolledCount=2 | 李天宇 | `tests/enroll.test.ts:21`；`evidence.md` 红/绿 | 通过 | 待互验（别组未定） |
| AC-2.2 | 容量 1 已满，alice enroll → 201 {status:"waitlisted",position:1}，waitlist=["alice"] | 李天宇 | `tests/enroll.test.ts:31`；`evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |
| AC-2.3 | alice 已选 8 门，选第 9 门 → 409 “最多选 8 门”，enrolledCount=0、waitlist=[] | 李天宇 | `tests/enroll.test.ts:41`；`evidence.md` 红/绿/变异 | 通过 | 待互验（别组未定） |

> 判定为小组自检结果；验收员（另一组）到场互验后补签。未做的 AC 不计入本表。

---

## 未通过 / 阻断项

| 验收标准 | 为什么未通过 | 属阻断吗 | 处置（修 / 记入 retro 下轮候选） |
|---|---|---|---|
| （无） | | □是 □否 | |

---

## 本轮覆盖自检

- [x] 闸门 A 区每条 AC 都出现在本表（5 条）
- [x] 每条的证据指向真实文件 / 命令输出
- [x] `node tools/ac-coverage.mjs --iter 2` 全绿（5 条 AC 有测试、红绿证据齐、本轮有变异记录）
- [x] 负责人列两人都有——本轮判据岗李天宇主责 5 条，安彬彬（集成+门禁岗）负责本表验收与合并，会后补署名

> 集成+门禁岗（验收与合并）：安彬彬　2026-12-30（PR #1，CI gate/plan/verify 全绿，Merge commit 1d860ee）

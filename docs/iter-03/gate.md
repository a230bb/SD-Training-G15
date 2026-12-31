# 迭代 3 · 判据闸门

> 第 15 组 · 判据岗：安彬彬 · 集成+门禁岗：李天宇 · 2026-12-31

## A · AI 起草

### A0 本轮取自哪些用户故事

- **US-3（退课与自动补位）** → AC-3.1（正常）、AC-3.2（异常）、AC-3.3（边界）

**本轮接口约定（可执行级细化，沿用 iter-02 的约定）**

- 认证：请求头 `x-user-id` 指定当前用户；预置账号 `admin`（管理员）、`alice` / `bob` / `carol`（学生）。错误响应体统一为 `{ message: string }`。
- 新增 `POST /courses/:id/drop`（学生退自己的已选课）：成功 `200` `{ status: "dropped" }`；非「已选」状态 `409` `{ message: "只能退已选课程" }`；课程不存在 `404` `{ message: "课程不存在" }`；未登录 `401` `{ message: "未登录" }`；非学生 `403` `{ message: "无权限" }`。
- `Enrollment.status` 取值：`enrolled`（已选）/ `waitlisted`（候补）/ `dropped`（退课）/ `expired`（候补已失效）。
- `GET /courses/:id` 的 `waitlist` 只列 `status = "waitlisted"` 的学生，按入队先后（自增 id 升序）；`enrolledCount` 只数 `status = "enrolled"`。
- 补位规则：退课成功后，在同一事务里取候补队首（最早入队的 `waitlisted` 记录）：若该生已选门数（`status = "enrolled"` 计数，不含刚退的这一门）小于 `maxCoursesPerStudent`（8），则把该候补记录改为 `enrolled`；否则把该条候补记录置为 `expired`（移出队列），顺延看下一位，直到补上或队列为空。
- 常量沿用 `src/domain/config.ts`：`maxCoursesPerStudent = 8`、`maxCourseCapacity = 300`。

### A1 判据（一个场景一段）

#### AC-3.1　退课释放名额并自动补位给候补队首
- **类型**：正常
- **Given**：管理员已建课程「数据结构」容量 1；学生 bob 已选该课（已选人数 1）；候补队列 = [alice, carol]（alice 先入队，carol 后入队）；bob 已登录
- **When**：bob 发 `POST /courses/:id/drop`（请求头 `x-user-id: bob`）
- **Then**：返回 200，响应体 `{ status: "dropped" }`；bob 在该课记录状态 = `dropped`；alice 在该课状态 = `enrolled`；GET /courses/:id 的 enrolledCount = 1、waitlist = ["carol"]（carol 位置 1）
- **级别**：L2
- **测试**：tests/drop.test.ts:22

#### AC-3.2　非已选状态退课被拒
- **类型**：异常
- **Given**：管理员已建课程「数据结构」容量 1，bob 已选（已选人数 1）；alice 已登录且该课状态为 `waitlisted`（候补）；carol 已登录且对该课没有任何记录
- **When**：alice 发 `POST /courses/:id/drop`；随后 carol 也发 `POST /courses/:id/drop`
- **Then**：两次都返回 409，响应体 message 为“只能退已选课程”；alice 该课状态仍为 `waitlisted`，GET /courses/:id 的 waitlist = ["alice"]、enrolledCount = 1；carol 该课仍无记录（waitlist 不变）
- **级别**：L2
- **测试**：tests/drop.test.ts:46

#### AC-3.3　补位跳过超上限候补者并顺延
- **类型**：边界
- **Given**：管理员已建课程「数据结构」容量 1；bob 已选该课；候补队列 = [alice, carol]（alice 在前）；alice 已选 8 门其他课（已达上限 8），carol 已选 1 门其他课
- **When**：bob 发 `POST /courses/:id/drop`
- **Then**：返回 200，响应体 `{ status: "dropped" }`；alice 在该课记录状态 = `expired`（移出队列）；carol 在该课状态 = `enrolled`；GET /courses/:id 的 enrolledCount = 1、waitlist = []
- **级别**：L3
- **测试**：tests/drop.test.ts:68

### A2 本轮不做什么

| 砍掉的 | 谁的什么需求这轮没被满足 |
|---|---|
| AC-2.4（重复选课被拒）、AC-4.1、AC-4.2（权限边界）、AC-6.1（关闭选课后选课被拒） | 学生重复选课不被拦截、越权（退他人的课 / 学生调管理员接口）与关闭选课规则——排在第 3 轮（iter-05） |
| AC-5.1、AC-5.2（并发一致性） | 两人同时抢最后一个名额、退课与抢课同时发生时补位优先——排在第 4 轮（iter-06） |
| 退出候补、关闭选课不补位、无候补不补位、管理员强制退课（AC-6.2–6.5、AC-7.1） | 已在《整体迭代计划》§3 砍掉，代价见 PRD §9 |

> 注：本轮 AC-3.2 之外，`POST /courses/:id/drop` 的 401（未登录）/ 403（非学生）/ 404（课程不存在）按接口约定实现，留给 iter-05 的 AC-4.1、AC-4.2 验收。

### A2b 新增场景申请（默认留空）

| 想补的情况 | 为什么 PRD 当时没想到 | 建议编号 | 学生确认（是/否） |
|---|---|---|---|
| （无） | | | |

### A3 反向验证（变异）

- 退课时不触发补位（只把退课者置 `dropped`，不取候补队首）→ AC-3.1 变红（alice 仍为 `waitlisted`）
- 补位时不检查候补者是否已达 8 门上限（去掉 `已选门数 < maxCoursesPerStudent` 判断）→ AC-3.3 变红（alice 被转正为 `enrolled`）
- 去掉非「已选」状态的 409 判断（候补 / 无记录也允许退课）→ AC-3.2 变红（返回 200 而非 409）
- 补位时不把候补记录状态改为 `enrolled`，或退课时不把退课者置为 `dropped` → AC-3.1 变红
- 补位跳过超上限者时只顺延、不把该候补记录置为 `expired`（留在队列里）→ AC-3.3 变红（waitlist 非空）

---

## B · 学生审核（AI 不许填这一区）

### B1 逐条批注
- B-AC-3.1 已核对，无改动（08:47）
- B-AC-3.2 已核对，无改动（08:47）
- B-AC-3.3 已核对，无改动（08:48）

### B2 本轮我的判断
逐条核对 A 区三条判据：AC-3.1 的补位顺序和队列结果与 PRD 一致；AC-3.2 的 409 文案与状态不变写清楚了；AC-3.3 的 8 门上限和 expired 移出队列是正确的最危险边界。未脑补字段，没有可改的地方。

### B3 批准

<!-- gate-approval: 由 /approve 命令写入，学生勿手动编辑 -->

<!-- gate-approval v1 h:5ce027326d6a999c t:2026-12-31 08:52 by:安彬彬 -->

# 迭代 2 · 判据闸门

> 第 15 组 · 判据岗：李天宇 · 集成+门禁岗：安彬彬 · 2026-12-30

## A · AI 起草

### A0 本轮取自哪些用户故事

- **US-1（课程与名额管理）** → AC-1.1（正常）、AC-1.2（边界）
- **US-2（学生选课与候补）** → AC-2.1（正常）、AC-2.2（正常）、AC-2.3（边界）

**本轮接口约定（可执行级细化，来自 needs/PRD 的 GWT）**

- 认证：请求头 `x-user-id` 指定当前用户；应用启动时预置账号 `admin`（管理员）、`alice` / `bob` / `carol`（学生）。
- `POST /courses`（仅管理员）：body `{ name, capacity }` → `201` `{ id, name, capacity, status: "open" }`；非法容量 `400` `{ message: "容量必须为 1 到 300 之间的整数" }`；非管理员 `403` `{ message }`。
- `GET /courses` → `200` 课程数组 `[{ id, name, capacity, status }]`。
- `GET /courses/:id` → `200` `{ id, name, capacity, status, enrolledCount, waitlist: [userId...] }`（waitlist 按入队先后）。
- `POST /courses/:id/enroll`（学生）：有空位 → `201` `{ status: "enrolled", position: null }`；满员 → `201` `{ status: "waitlisted", position: 1 }`（位置为 1 起的队内序号）；超每人上限 → `409` `{ message: "最多选 8 门" }`。
- 错误响应体统一为 `{ message: string }`。
- 边界配置：`maxCoursesPerStudent = 8`、`maxCourseCapacity = 300`（放在领域层配置模块，便于校准）。

### A1 判据（一个场景一段）

#### AC-1.1　管理员建课设容量成功
- **类型**：正常
- **Given**：管理员已登录（请求头 x-user-id: admin）；库里没有任何课程
- **When**：管理员 POST /courses 提交 `{ name: "数据结构", capacity: 30 }`
- **Then**：返回 201；响应体含 `{ name: "数据结构", capacity: 30, status: "open" }` 且 id 为整数；随后 GET /courses 返回长度 1 的列表，含该课程
- **级别**：L2
- **测试**：tests/course.test.ts:13

#### AC-1.2　非法容量被拒绝创建
- **类型**：边界
- **Given**：管理员已登录；库里没有任何课程
- **When**：分别以 capacity = 0、-1、301、1.5 提交 POST /courses `{ name: "数据结构", capacity }`
- **Then**：每次返回 400，响应体 message 为“容量必须为 1 到 300 之间的整数”；GET /courses 列表仍为空（长度 0）
- **级别**：L3
- **测试**：tests/course.test.ts:24

#### AC-2.1　课程有空位时选课成功
- **类型**：正常
- **Given**：管理员已建课程「数据结构」容量 30；学生 bob 已是该课「已选」（已选人数 1）；学生 alice 已登录
- **When**：alice POST /courses/:id/enroll
- **Then**：返回 201，响应体 `{ status: "enrolled" }`；GET /courses/:id 的 enrolledCount = 2
- **级别**：L2
- **测试**：tests/enroll.test.ts:21

#### AC-2.2　满员后进入候补队尾
- **类型**：正常
- **Given**：管理员已建课程「数据结构」容量 1；学生 bob 已选（已选人数 1 = 容量）；学生 alice 已登录
- **When**：alice POST /courses/:id/enroll
- **Then**：返回 201，响应体 `{ status: "waitlisted", position: 1 }`；GET /courses/:id 的 waitlist = ["alice"]
- **级别**：L2
- **测试**：tests/enroll.test.ts:31

#### AC-2.3　超过每人选课上限 8 门被拒
- **类型**：边界
- **Given**：学生 alice 已选 8 门课（每门由管理员建、容量 10，均「已选」）；管理员再建第 9 门「课程9」容量 10
- **When**：alice POST /courses/:id/enroll（第 9 门）
- **Then**：返回 409，响应体 message 为“最多选 8 门”；GET /courses/:id 的 enrolledCount = 0、waitlist = []
- **级别**：L3
- **测试**：tests/enroll.test.ts:41

### A2 本轮不做什么

| 砍掉的 | 谁的什么需求这轮没被满足 |
|---|---|
| AC-3.1、AC-3.2、AC-3.3（退课与自动补位） | 已选学生退课、候补队首转正、跳过超上限者——排在第 2 轮（iter-03） |
| AC-2.4（重复选课被拒）、AC-4.1、AC-4.2（权限边界）、AC-6.1（关闭选课后选课被拒） | 学生重复选课不被拦截、越权与关闭选课规则——排在第 3 轮（iter-05） |
| AC-5.1、AC-5.2（并发一致性） | 两人同时抢最后一个名额、退课与抢课同时的补位优先——排在第 4 轮（iter-06） |
| 退出候补、关闭选课不补位、无候补不补位、管理员强制退课（AC-6.2–6.5、AC-7.1） | 已在《整体迭代计划》§3 砍掉，代价见 PRD §9 |

> 注：本轮 AC-1.2 的边界场景之外，学生调用 `POST /courses` 的非管理员 `403` 规则按接口约定实现（留给 iter-05 的 AC-4.2 验收）。

### A2b 新增场景申请（默认留空）

| 想补的情况 | 为什么 PRD 当时没想到 | 建议编号 | 学生确认（是/否） |
|---|---|---|---|
| （无） | | | |

### A3 反向验证（变异）

- 把容量上限 300 改成 3000 → AC-1.2 中 capacity=301 的断言变红
- 把满员判定 `enrolledCount >= capacity` 改成 `enrolledCount > capacity` → AC-2.2 变红（满员时 alice 会变已选而非候补）
- 把每人上限 8 改成 9（或去掉上限判断） → AC-2.3 变红
- 把建课默认状态 `open` 改成 `closed` → AC-1.1 变红

---

## B · 学生审核（AI 不许填这一区）

### B1 逐条批注

- B-AC-1.1 已核对，无改动（15:17）
- B-AC-1.2 已核对，无改动（15:17）
- B-AC-2.1 已核对，无改动（15:17）
- B-AC-2.2 已核对，无改动（15:17）
- B-AC-2.3 已核对，无改动（15:17）

### B2 本轮我的判断

- AI 最可能脑补的一处是：错误文案（400“容量必须为 1 到 300 之间的整数”、409“最多选 8 门”的中文提示文案，needs 里拍过，最容易被 AI 写走样）
- 我特意加严的一条是：无（本轮判据按 needs 拍板原样，未额外加严）

逐条核对后确认 AI 未脑补，理由是：5 条判据与 needs 拍板的 GWT 一致，按我说的来，没有多出来的需求。

**本轮新增实体 / 字段核对**（签字后写实体类前填）：

| 新增的实体类 / 字段 | 被哪条 `AC-n.m` 逼出来 | 唯一约束用什么装饰器 / 删除关联 | 谁可改 |
|---|---|---|---|
| Course（id / name / capacity / status） | AC-1.1、AC-1.2 | 无（本轮无重复课程约束的 AC） | 管理员建课（AC-1.1）；后续轮次开关选课 |
| Enrollment（id / courseId / userId / status） | AC-2.1、AC-2.2、AC-2.3 | `@Index(['courseId', 'userId'], { unique: true })` 兜底防重复选课（本轮状态只用到 enrolled / waitlisted） | 学生本人（本轮只有已选/候补写入） |

### B3 批准

<!-- gate-approval: 由 /approve 命令写入，学生勿手动编辑 -->

<!-- gate-approval v1 h:96f2534cb84f7ed6 t:2026-12-30 15:17 by:李天宇 -->

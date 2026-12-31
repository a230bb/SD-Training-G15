# 代码导览图（code-map）· 第 15 组

> 答辩「指定人指认代码」用。半天 2 开工前先贴骨架目录树；每轮闸门签字后补本轮新增实体与关键文件；半天 7 / 答辩前整理一次。

## 1 目录分层（半天 2 开工前骨架）

```text
SD-Training-G15/
├─ package.json              # 四个脚本：check / lint / test / verify
├─ tsconfig.json             # strict + experimentalDecorators + noEmit
├─ vitest.config.ts          # environment: node
├─ .gitignore                # node_modules / .env / dist / *.db*
├─ src/
│  ├─ entities/              # TypeORM 实体类（Code First，表结构唯一真源）——每轮按已签字 AC 增量增加
│  ├─ domain/                # 纯业务规则 + Zod 输入 schema（不 import infra/use-cases）
│  ├─ use-cases/             # 用例入口：一个业务动作一个函数
│  ├─ infra/
│  │  └─ data-source.ts      # createDataSource()：better-sqlite3 + synchronize: true + dropSchema: false
│  └─ app.ts                 # createApp()：Fastify 实例 + 初始化 DataSource + 注册路由
├─ tests/
│  ├─ *.test.ts              # 验收测试：只打 Fastify inject 真实入口，测试名带 @ac AC-n.m
│  └─ unit/                  # 单元测试：有逻辑的实现先红后绿
├─ docs/                     # 过程文档（grill / iter-NN / trace / defense）
├─ templates/ tools/         # 课程模板与门禁脚本（不改不绕）
└─ .github/workflows/ci.yml  # CI 三闸：gate / plan / verify
```

## 2 层间约定

| 层 | 放什么 | 不做什么 |
|---|---|---|
| `entities/` | `@Entity()` 实体类与显式列类型 | 不写业务判断、不手写 DDL |
| `domain/` | Zod 输入 schema、纯规则 | 不 import infra/use-cases |
| `use-cases/` | 校验 → 调规则 → 经 infra 读写 → 返回结果 | 不写 HTTP 状态码 |
| `infra/` | `createDataSource()`，唯一碰 DB 连接的地方 | 不写业务规则 |
| `app.ts` | 路由：把请求翻成用例调用，把结果翻成响应 | 不写业务规则、不直接拼 SQL |

## 3 数据中心（半天 2 开工前）

- `DataSource` 配置：`src/infra/data-source.ts`，`type: 'better-sqlite3'`，`synchronize: true`，`dropSchema: false`；运行时与测试（`:memory:`）共用同一个 `createDataSource()`。
- 认证约定：请求头 `x-user-id` 指定当前用户（预置账号：`admin`、`alice`、`bob`、`carol`），由应用层解析成当前角色。

## 4 逐轮增量的实体类与自动生成的表结构

| 轮次 | 新增实体类 | 被哪些 AC 逼出来 | 自动生成的表 / 列 |
|---|---|---|---|
| iter-02 | `src/entities/Course.ts`（id / name / capacity / status） | AC-1.1、AC-1.2 | 表 `courses`：`id` 自增主键、`name` varchar(100)、`capacity` integer、`status` varchar(20) |
| iter-02 | `src/entities/Enrollment.ts`（id / courseId / userId / status） | AC-2.1、AC-2.2、AC-2.3 | 表 `enrollments`：`id` 自增主键、`courseId` integer、`userId` varchar(50)、`status` varchar(20)，唯一索引 `(courseId, userId)` |
| iter-03 | 无新增实体；`src/entities/Enrollment.ts` 的 `status` 列类型改为 `EnrollmentStatus`（取值扩展到 enrolled / waitlisted / dropped / expired） | AC-3.1、AC-3.2、AC-3.3 | 表 `enrollments` 不变，`status` varchar(20) 新增取值 `dropped`（退课）、`expired`（候补已失效） |
| iter-05 | | | |
| iter-06 | | | |

## 5 关键文件说明（逐轮补）

| 文件 | 说明 | 轮次 |
|---|---|---|
| `src/infra/data-source.ts` | DataSource 组装（better-sqlite3 + synchronize） | iter-02 骨架 |
| `src/app.ts` | Fastify 入口 `createApp(database)`：POST /courses、GET /courses、GET /courses/:id、POST /courses/:id/enroll；请求头 `x-user-id` 认证 | iter-02 |
| `src/domain/config.ts` | 边界配置 `limits.maxCoursesPerStudent=8`、`limits.maxCourseCapacity=300` | iter-02 |
| `src/domain/course.ts` | `parseNewCourse`：Zod 校验课程名与容量（1–300 整数） | iter-02 |
| `src/domain/enrollment.ts` | `decideEnrollment`：上限 8 → 已选/候补队尾判定 | iter-02 |
| `src/domain/auth.ts` | 预置账号与角色（admin / alice / bob / carol） | iter-02 |
| `src/use-cases/courses.ts` / `enroll.ts` | 建课/查课用例、选课用例（事务内统计与写入） | iter-02 |
| `tests/course.test.ts` / `tests/enroll.test.ts` | 验收测试（@ac AC-1.1…AC-2.3） | iter-02 |
| `tests/unit/course.test.ts` / `enrollment.test.ts` | 单元测试（先红后绿） | iter-02 |
| `src/domain/drop.ts` | `decideDrop`（只有已选可退，否则 409「只能退已选课程」）、`decideRefill`（候补者已选 < 8 → promote，否则 expire） | iter-03 |
| `src/use-cases/drop.ts` | 退课 + 自动补位用例：同一 `ds.transaction` 里把退课者置 `dropped`，再按入队顺序取候补队首，未达上限转 `enrolled`、达上限置 `expired` 并顺延下一位 | iter-03 |
| `src/app.ts`（iter-03 增量） | 新增 `POST /courses/:id/drop` 路由：成功 200 `{ status: "dropped" }`；非已选 409；未登录 401、非学生 403、课程不存在 404 | iter-03 |
| `tests/drop.test.ts` | 验收测试（@ac AC-3.1、AC-3.2、AC-3.3，起始行 22 / 46 / 68 对齐闸门 A1） | iter-03 |
| `tests/unit/drop.test.ts` | 单元测试 `decideDrop` / `decideRefill`（先红后绿） | iter-03 |

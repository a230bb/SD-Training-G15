# 迭代 2 · 证据（红 → 绿 → 变异）

> 第 15 组 · 2026-12-30 · 判据岗：李天宇

### 本轮接缝

- **验收层**（闸门 A1 约定）：Fastify 真实入口 `createApp(':memory:')` + `app.inject()`；测试文件 `tests/course.test.ts`、`tests/enroll.test.ts`，只 import `src/app`；用真 SQLite 内存库。抓：HTTP 状态码、响应体字段、GET 列表/详情结果；漏：内部实现细节。
- **单元层**（经学生确认的接缝）：`src/domain/course.ts` 的 `parseNewCourse(input)`（输入 → 校验通过/提示）与 `src/domain/enrollment.ts` 的 `decideEnrollment(input)`（已选数/容量/候补数/个人已选数 → 判定结果）。测试 `tests/unit/course.test.ts`、`tests/unit/enrollment.test.ts`。

### AC-1.1 管理员建课设容量成功 · 红（实现前，2026-12-30T15:18）

```text
FAIL  tests/course.test.ts > 课程管理 > AC-1.1 管理员建课设容量成功 @ac AC-1.1
AssertionError: expected 404 to be 201 // Object.is equality

- Expected
+ Received

- 201
+ 404

 ❯ tests/course.test.ts:15:28
     13|   it('AC-1.1 管理员建课设容量成功 @ac AC-1.1', async () => {
     14|     const res = await app.inject({ method: 'POST', url: '/courses', he…
     15|     expect(res.statusCode).toBe(201);
       |                            ^
     16|     const created = res.json();
     17|     expect(created).toMatchObject({ name: '数据结构', capacity: 30, status…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯
```
<!-- ev AC-1.1 red 2026-12-30T15:18 -->

### AC-1.1 管理员建课设容量成功 · 绿（实现后，2026-12-30T15:19）

```text
 ✓ tests/course.test.ts > 课程管理 > AC-1.1 管理员建课设容量成功 @ac AC-1.1 111ms

 Test Files  2 passed (2)
      Tests  5 passed (5)
```
<!-- ev AC-1.1 green 2026-12-30T15:19 -->

### AC-1.2 非法容量被拒绝创建 · 红（实现前，2026-12-30T15:18）

```text
FAIL  tests/course.test.ts > 课程管理 > AC-1.2 非法容量被拒绝创建 @ac AC-1.2
AssertionError: expected 404 to be 400 // Object.is equality

- Expected
+ Received

- 400
+ 404

 ❯ tests/course.test.ts:27:30
     25|     for (const capacity of [0, -1, 301, 1.5]) {
     26|       const res = await app.inject({ method: 'POST', url: '/courses', …
     27|       expect(res.statusCode).toBe(400);
       |                              ^
     28|       expect(res.json()).toMatchObject({ message: '容量必须为 1 到 300 之间的整数…
     29|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯
```
<!-- ev AC-1.2 red 2026-12-30T15:18 -->

### AC-1.2 非法容量被拒绝创建 · 绿（实现后，2026-12-30T15:19）

```text
 ✓ tests/course.test.ts > 课程管理 > AC-1.2 非法容量被拒绝创建 @ac AC-1.2 6ms

 Test Files  2 passed (2)
      Tests  5 passed (5)
```
<!-- ev AC-1.2 green 2026-12-30T15:19 -->

### AC-2.1 课程有空位时选课成功 · 红（实现前，2026-12-30T15:18）

```text
FAIL  tests/enroll.test.ts > 学生选课与候补 > AC-2.1 课程有空位时选课成功 @ac AC-2.1
AssertionError: expected 404 to be 201 // Object.is equality

- Expected
+ Received

- 201
+ 404

 ❯ createCourse tests/enroll.test.ts:16:26
     14| async function createCourse(name: string, capacity: number) {
     15|   const res = await app.inject({ method: 'POST', url: '/courses', head…
     16|   expect(res.statusCode).toBe(201);
       |                          ^
     17|   return res.json() as { id: number };
     18| }
 ❯ tests/enroll.test.ts:22:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯
```
<!-- ev AC-2.1 red 2026-12-30T15:18 -->

### AC-2.1 课程有空位时选课成功 · 绿（实现后，2026-12-30T15:19）

```text
 ✓ tests/enroll.test.ts > 学生选课与候补 > AC-2.1 课程有空位时选课成功 @ac AC-2.1 115ms

 Test Files  2 passed (2)
      Tests  5 passed (5)
```
<!-- ev AC-2.1 green 2026-12-30T15:19 -->

### AC-2.2 满员后进入候补队尾 · 红（实现前，2026-12-30T15:18）

```text
FAIL  tests/enroll.test.ts > 学生选课与候补 > AC-2.2 满员后进入候补队尾 @ac AC-2.2
AssertionError: expected 404 to be 201 // Object.is equality

- Expected
+ Received

- 201
+ 404

 ❯ createCourse tests/enroll.test.ts:16:26
     14| async function createCourse(name: string, capacity: number) {
     15|   const res = await app.inject({ method: 'POST', url: '/courses', head…
     16|   expect(res.statusCode).toBe(201);
       |                          ^
     17|   return res.json() as { id: number };
     18| }
 ❯ tests/enroll.test.ts:32:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯
```
<!-- ev AC-2.2 red 2026-12-30T15:18 -->

### AC-2.2 满员后进入候补队尾 · 绿（实现后，2026-12-30T15:19）

```text
 ✓ tests/enroll.test.ts > 学生选课与候补 > AC-2.2 满员后进入候补队尾 @ac AC-2.2 8ms

 Test Files  2 passed (2)
      Tests  5 passed (5)
```
<!-- ev AC-2.2 green 2026-12-30T15:19 -->

### AC-2.3 超过每人选课上限 8 门被拒 · 红（实现前，2026-12-30T15:18）

```text
FAIL  tests/enroll.test.ts > 学生选课与候补 > AC-2.3 超过每人选课上限 8 门被拒 @ac AC-2.3
AssertionError: expected 404 to be 201 // Object.is equality

- Expected
+ Received

- 201
+ 404

 ❯ createCourse tests/enroll.test.ts:16:26
     14| async function createCourse(name: string, capacity: number) {
     15|   const res = await app.inject({ method: 'POST', url: '/courses', head…
     16|   expect(res.statusCode).toBe(201);
       |                          ^
     17|   return res.json() as { id: number };
     18| }
 ❯ tests/enroll.test.ts:43:17

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯
```
<!-- ev AC-2.3 red 2026-12-30T15:18 -->

### AC-2.3 超过每人选课上限 8 门被拒 · 绿（实现后，2026-12-30T15:19）

```text
 ✓ tests/enroll.test.ts > 学生选课与候补 > AC-2.3 超过每人选课上限 8 门被拒 @ac AC-2.3 14ms

 Test Files  2 passed (2)
      Tests  5 passed (5)
```
<!-- ev AC-2.3 green 2026-12-30T15:19 -->

### unit course.test.ts · 红（2026-12-30T15:18）

```text
FAIL  tests/unit/course.test.ts [ tests/unit/course.test.ts ]
Error: Cannot find module '../../src/domain/course' imported from D:/PythonProjects/神经网络实训/SD-Training-G15/tests/unit/course.test.ts
 ❯ tests/unit/course.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { parseNewCourse } from '../../src/domain/course';
       | ^
      3|
      4| describe('课程输入校验', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
```
<!-- ev unit course.test.ts red 2026-12-30T15:18 -->

### unit course.test.ts · 绿（2026-12-30T15:19）

```text
 ✓ tests/unit/course.test.ts > 课程输入校验 > 合法容量 1 与 300 被接受 2ms
 ✓ tests/unit/course.test.ts > 课程输入校验 > 容量 0、-1、301、1.5 被拒并返回统一中文提示 1ms
 ✓ tests/unit/course.test.ts > 课程输入校验 > 课程名为空被拒 0ms
 Test Files  2 passed (2)
      Tests  7 passed (7)
```
<!-- ev unit course.test.ts green 2026-12-30T15:19 -->

### unit enrollment.test.ts · 红（2026-12-30T15:18）

```text
FAIL  tests/unit/enrollment.test.ts [ tests/unit/enrollment.test.ts ]
Error: Cannot find module '../../src/domain/enrollment' imported from D:/PythonProjects/神经网络实训/SD-Training-G15/tests/unit/enrollment.test.ts
 ❯ tests/unit/enrollment.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { decideEnrollment } from '../../src/domain/enrollment';
       | ^
      3|
      4| describe('选课规则判定', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
```
<!-- ev unit enrollment.test.ts red 2026-12-30T15:18 -->

### unit enrollment.test.ts · 绿（2026-12-30T15:19）

```text
 ✓ tests/unit/enrollment.test.ts > 选课规则判定 > 未满员 → 已选 1ms
 ✓ tests/unit/enrollment.test.ts > 选课规则判定 > 恰好满员（已选人数 = 容量）→ 候补，位置 = 当前候补人数 + 1 0ms
 ✓ tests/unit/enrollment.test.ts > 选课规则判定 > 已选满 8 门 → 拒绝（409 最多选 8 门） 0ms
 ✓ tests/unit/enrollment.test.ts > 选课规则判定 > 已选 7 门仍可选第 8 门 0ms
 Test Files  2 passed (2)
      Tests  7 passed (7)
```
<!-- ev unit enrollment.test.ts green 2026-12-30T15:19 -->

### 变异 AC-1.2 · 改坏（把 `src/domain/config.ts` 的 `maxCourseCapacity: 300` 改成 `3000`（上限放宽））→ 预期 AC-1.2 变红

```text
❯ tests/course.test.ts (2 tests | 1 failed) 112ms
   ❯ 课程管理 (2)
     × AC-1.2 非法容量被拒绝创建 @ac AC-1.2 9ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/course.test.ts > 课程管理 > AC-1.2 非法容量被拒绝创建 @ac AC-1.2
AssertionError: expected { message: '容量必须为 1 到 3000 之间的整数' } to match object { message: '容量必须为 1 到 300 之间的整数' }

- Expected
+ Received

  {
-   "message": "容量必须为 1 到 300 之间的整数",
+   "message": "容量必须为 1 到 3000 之间的整数",
  }

 ❯ tests/course.test.ts:28:26
     26|       const res = await app.inject({ method: 'POST', url: '/courses', …
     27|       expect(res.statusCode).toBe(400);
     28|       expect(res.json()).toMatchObject({ message: '容量必须为 1 到 300 之间的整数…
       |                          ^
     29|     }
     30|     const list = await app.inject({ method: 'GET', url: '/courses', he…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-1.2 mutation 2026-12-30T15:19 -->

（已改回原行；改回后 `pnpm verify` 恢复 `Test Files 4 passed (4) / Tests 12 passed (12)`）

### 变异 AC-2.2 · 改坏（把 `src/domain/enrollment.ts` 的满员判定 `enrolledCount < capacity` 改成 `enrolledCount <= capacity`（边界翻车））→ 预期 AC-2.2 变红

```text
❯ tests/enroll.test.ts (3 tests | 1 failed) 133ms
   ❯ 学生选课与候补 (3)
     × AC-2.2 满员后进入候补队尾 @ac AC-2.2 11ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/enroll.test.ts > 学生选课与候补 > AC-2.2 满员后进入候补队尾 @ac AC-2.2
AssertionError: expected { status: 'enrolled', position: null } to match object { status: 'waitlisted', position: 1 }

- Expected
+ Received

  {
-   "position": 1,
-   "status": "waitlisted",
+   "position": null,
+   "status": "enrolled",
  }

 ❯ tests/enroll.test.ts:36:24
     34|     const res = await app.inject({ method: 'POST', url: `/courses/${co…
     35|     expect(res.statusCode).toBe(201);
     36|     expect(res.json()).toMatchObject({ status: 'waitlisted', position:…
       |                        ^
     37|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     38|     expect(detail.json()).toMatchObject({ waitlist: ['alice'] });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-2.2 mutation 2026-12-30T15:19 -->

（已改回原行；改回后 `pnpm verify` 恢复 `Test Files 4 passed (4) / Tests 12 passed (12)`）

### 变异 AC-2.3 · 改坏（把 `src/domain/config.ts` 的 `maxCoursesPerStudent: 8` 改成 `9`（常量改坏））→ 预期 AC-2.3 变红

```text
❯ tests/enroll.test.ts (3 tests | 1 failed) 132ms
   ❯ 学生选课与候补 (3)
     × AC-2.3 超过每人选课上限 8 门被拒 @ac AC-2.3 15ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/enroll.test.ts > 学生选课与候补 > AC-2.3 超过每人选课上限 8 门被拒 @ac AC-2.3
AssertionError: expected 201 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 201

 ❯ tests/enroll.test.ts:48:28
     46|     const ninth = await createCourse('课程9', 10);
     47|     const res = await app.inject({ method: 'POST', url: `/courses/${ni…
     48|     expect(res.statusCode).toBe(409);
       |                            ^
     49|     expect(res.json()).toMatchObject({ message: '最多选 8 门' });
     50|     const detail = await app.inject({ method: 'GET', url: `/courses/${…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-2.3 mutation 2026-12-30T15:19 -->

（已改回原行；改回后 `pnpm verify` 恢复 `Test Files 4 passed (4) / Tests 12 passed (12)`）

### 变异 AC-1.1 · 改坏（把 `src/use-cases/courses.ts` 的建课默认状态 `status: 'open'` 改成 `status: 'closed'`）→ 预期 AC-1.1 变红

```text
❯ tests/course.test.ts (2 tests | 1 failed) 116ms
   ❯ 课程管理 (2)
     × AC-1.1 管理员建课设容量成功 @ac AC-1.1 106ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/course.test.ts > 课程管理 > AC-1.1 管理员建课设容量成功 @ac AC-1.1
AssertionError: expected { id: 1, name: '数据结构', …(2) } to match object { name: '数据结构', capacity: 30, …(1) }
(1 matching property omitted from actual)

- Expected
+ Received

  {
    "capacity": 30,
    "name": "数据结构",
-   "status": "open",
+   "status": "closed",
  }

 ❯ tests/course.test.ts:17:21
     15|     expect(res.statusCode).toBe(201);
     16|     const created = res.json();
     17|     expect(created).toMatchObject({ name: '数据结构', capacity: 30, status…
       |                     ^
     18|     expect(Number.isInteger(created.id)).toBe(true);
     19|     const list = await app.inject({ method: 'GET', url: '/courses', he…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-1.1 mutation 2026-12-30T15:19 -->

（已改回原行；改回后 `pnpm verify` 恢复 `Test Files 4 passed (4) / Tests 12 passed (12)`）

## 汇总

- 验收测试红：`Test Files 2 failed (2) / Tests 5 failed (5)`（2026-12-30T15:18，实现前）
- 验收测试绿：`Test Files 2 passed (2) / Tests 5 passed (5)`（2026-12-30T15:19，实现后）
- 单元测试红：`Test Files 2 failed (2)`（模块未实现，2026-12-30T15:18）→ 绿：`Tests 7 passed (7)`（2026-12-30T15:19）
- 变异 4 次全部被对应测试抓到并已改回：AC-1.2、AC-2.2、AC-2.3、AC-1.1
- `pnpm verify`：`Test Files 4 passed (4) / Tests 12 passed (12)`

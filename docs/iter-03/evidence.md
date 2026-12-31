# 迭代 3 · 证据（红 → 绿 → 变异）

> 第 15 组 · 2026-12-31 · 判据岗：安彬彬

### 本轮接缝

- **验收层**（闸门 A1 约定）：Fastify 真实入口 `createApp(':memory:')` + `app.inject()`；测试文件 `tests/drop.test.ts`，只 import `src/app`；用真 SQLite 内存库。抓：HTTP 状态码、响应体字段、`GET /courses/:id` 的 `enrolledCount` / `waitlist`；漏：单条选课记录的精确状态值（接口不返回个人选课状态，`dropped` / `expired` 只能用"能否再退课"等可观察行为间接验证）。
- **单元层**（经学生确认的接缝）：`src/domain/drop.ts` 的 `decideDrop(status)`（已选→ok，候补/已退/失效/无记录→409 只能退已选课程）与 `decideRefill(candidateEnrolledCount)`（< 8→promote，≥ 8→expire）。测试 `tests/unit/drop.test.ts`。

### AC-3.1 退课释放名额并自动补位给候补队首 · 红（实现前，2026-12-31T08:55）

```text
 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1
AssertionError: expected 404 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 404

 ❯ tests/drop.test.ts:30:28
     28|     expect(before.json()).toMatchObject({ enrolledCount: 1, waitlist: …
     29|     const res = await app.inject({ method: 'POST', url: `/courses/${co…
     30|     expect(res.statusCode).toBe(200);
       |                            ^
     31|     expect(res.json()).toEqual({ status: 'dropped' });
     32|     const detail = await app.inject({ method: 'GET', url: `/courses/${…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯
```
<!-- ev AC-3.1 red 2026-12-31T08:55 -->

### AC-3.1 退课释放名额并自动补位给候补队首 · 绿（实现后，2026-12-31T09:00）

```text
✓ tests/drop.test.ts > 退课与候补自动补位 > AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 302ms

Test Files  6 passed (6)
Tests  19 passed (19)
```
<!-- ev AC-3.1 green 2026-12-31T09:00 -->

### AC-3.2 非已选状态退课被拒 · 红（实现前，2026-12-31T08:55）

```text
 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.2 非已选状态退课被拒 @ac AC-3.2
AssertionError: expected 404 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 404

 ❯ tests/drop.test.ts:51:33
     49|     await app.inject({ method: 'POST', url: `/courses/${course.id}/enr…
     50|     const aliceRes = await app.inject({ method: 'POST', url: `/courses…
     51|     expect(aliceRes.statusCode).toBe(409);
       |                                 ^
     52|     expect(aliceRes.json()).toMatchObject({ message: '只能退已选课程' });
     53|     const carolRes = await app.inject({ method: 'POST', url: `/courses…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯
```
<!-- ev AC-3.2 red 2026-12-31T08:55 -->

### AC-3.2 非已选状态退课被拒 · 绿（实现后，2026-12-31T09:00）

```text
✓ tests/drop.test.ts > 退课与候补自动补位 > AC-3.2 非已选状态退课被拒 @ac AC-3.2 13ms

Test Files  6 passed (6)
Tests  19 passed (19)
```
<!-- ev AC-3.2 green 2026-12-31T09:00 -->

### AC-3.3 补位跳过超上限候补者并顺延 · 红（实现前，2026-12-31T08:55）

```text
 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected 404 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 404

 ❯ tests/drop.test.ts:82:28
     80|     expect(cr.statusCode).toBe(201);
     81|     const res = await app.inject({ method: 'POST', url: `/courses/${co…
     82|     expect(res.statusCode).toBe(200);
       |                            ^
     83|     expect(res.json()).toEqual({ status: 'dropped' });
     84|     const detail = await app.inject({ method: 'GET', url: `/courses/${…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯
```
<!-- ev AC-3.3 red 2026-12-31T08:55 -->

### AC-3.3 补位跳过超上限候补者并顺延 · 绿（实现后，2026-12-31T09:00）

```text
✓ tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 38ms

Test Files  6 passed (6)
Tests  19 passed (19)
```
<!-- ev AC-3.3 green 2026-12-31T09:00 -->

### unit drop.test.ts · 红（实现前，2026-12-31T08:55）

```text
 FAIL  tests/unit/drop.test.ts [ tests/unit/drop.test.ts ]
Error: Cannot find module '../../src/domain/drop' imported from D:/作业/实训项目/SD-Training-G15/tests/unit/drop.test.ts
 ❯ tests/unit/drop.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { decideDrop, decideRefill } from '../../src/domain/drop';
       | ^
      3|
      4| describe('退课与补位规则判定', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯
```
<!-- ev unit drop.test.ts red 2026-12-31T08:55 -->

### unit drop.test.ts · 绿（实现后，2026-12-31T09:00）

```text
✓ tests/unit/drop.test.ts > 退课与补位规则判定 > 已选状态可以退课 3ms
✓ tests/unit/drop.test.ts > 退课与补位规则判定 > 候补 / 退课 / 失效 / 无记录 → 409 只能退已选课程 1ms
✓ tests/unit/drop.test.ts > 退课与补位规则判定 > 候补者已选 7 门（未达上限）→ 转正 1ms
✓ tests/unit/drop.test.ts > 退课与补位规则判定 > 候补者已选 8 门及以上（达上限）→ 失效并顺延 1ms

Test Files  6 passed (6)
Tests  19 passed (19)
```
<!-- ev unit drop.test.ts green 2026-12-31T09:00 -->

## 变异记录（按闸门 A3 逐条，一次只改一行 → 跑 tests/drop.test.ts → 逐字节改回）

> 6 次改回后都核对过文件 MD5 与改前一致；最后一次改回后重跑 `pnpm verify` 全绿（6 files / 19 tests）。

### 变异 1 · 退课时不触发补位

- 改了什么：`src/use-cases/drop.ts` 把 `for (const candidate of queue) {` 改成 `for (const candidate of [] as Enrollment[]) {`
- 预期：AC-3.1 变红（alice 仍候补，`enrolledCount` 为 0、`waitlist` 仍含 alice）

```text
 ❯ tests/drop.test.ts (3 tests | 2 failed) 360ms
   ❯ 退课与候补自动补位 (3)
     × AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 303ms
     ✓ AC-3.2 非已选状态退课被拒 @ac AC-3.2 16ms
     × AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 39ms

 Test Files  1 failed (1)
      Tests  2 failed | 1 passed (3)
   Start at  09:00:07
   Duration  1.57s (import 63%, tests 29%, transform 8%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, …(1) }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
-   "enrolledCount": 1,
+   "enrolledCount": 0,
    "waitlist": [
+     "alice",
      "carol",
    ],
  }

 ❯ tests/drop.test.ts:33:27
     31|     expect(res.json()).toEqual({ status: 'dropped' });
     32|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     33|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     34|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     35|     expect(aliceDrop.statusCode).toBe(200);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, waitlist: [] }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
-   "enrolledCount": 1,
-   "waitlist": [],
+   "enrolledCount": 0,
+   "waitlist": [
+     "alice",
+     "carol",
+   ],
  }

 ❯ tests/drop.test.ts:85:27
     83|     expect(res.json()).toEqual({ status: 'dropped' });
     84|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     85|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     86|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     87|     expect(aliceDrop.statusCode).toBe(409);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
```
<!-- ev AC-3.1 mutation 2026-12-31T09:00 -->

### 变异 2 · 补位时不检查 8 门上限

- 改了什么：`src/domain/drop.ts` 把 `return candidateEnrolledCount < limits.maxCoursesPerStudent ? 'promote' : 'expire';` 改成 `return 'promote';`
- 预期：AC-3.3 变红（已达 8 门的 alice 被转正，carol 没补上、`waitlist` 非空）

```text
 ❯ tests/drop.test.ts (3 tests | 1 failed) 353ms
   ❯ 退课与候补自动补位 (3)
     ✓ AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 298ms
     ✓ AC-3.2 非已选状态退课被拒 @ac AC-3.2 14ms
     × AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 40ms

 Test Files  1 failed (1)
      Tests  1 failed | 2 passed (3)
   Start at  09:00:10
   Duration  1.50s (import 64%, tests 30%, transform 5%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, waitlist: [] }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
    "enrolledCount": 1,
-   "waitlist": [],
+   "waitlist": [
+     "carol",
+   ],
  }

 ❯ tests/drop.test.ts:85:27
     83|     expect(res.json()).toEqual({ status: 'dropped' });
     84|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     85|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     86|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     87|     expect(aliceDrop.statusCode).toBe(409);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-3.3 mutation 2026-12-31T09:00 -->

### 变异 3 · 非已选状态也允许退课（去掉 409 判断）

- 改了什么：`src/domain/drop.ts` 把 `if (status === 'enrolled') return { kind: 'ok' };` 改成 `if (status === 'enrolled' || true) return { kind: 'ok' };`
- 预期：AC-3.2 变红（候补状态退课返回 200 而非 409）

```text
 ❯ tests/drop.test.ts (3 tests | 3 failed) 342ms
   ❯ 退课与候补自动补位 (3)
     × AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 286ms
     × AC-3.2 非已选状态退课被拒 @ac AC-3.2 14ms
     × AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 40ms

 Test Files  1 failed (1)
      Tests  3 failed (3)
   Start at  09:00:12
   Duration  1.51s (import 65%, tests 29%, transform 5%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1
AssertionError: expected 200 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 200

 ❯ tests/drop.test.ts:37:32
     35|     expect(aliceDrop.statusCode).toBe(200);
     36|     const bobDrop = await app.inject({ method: 'POST', url: `/courses/…
     37|     expect(bobDrop.statusCode).toBe(409);
       |                                ^
     38|   });
     39|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.2 非已选状态退课被拒 @ac AC-3.2
AssertionError: expected 200 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 200

 ❯ tests/drop.test.ts:51:33
     49|     await app.inject({ method: 'POST', url: `/courses/${course.id}/enr…
     50|     const aliceRes = await app.inject({ method: 'POST', url: `/courses…
     51|     expect(aliceRes.statusCode).toBe(409);
       |                                 ^
     52|     expect(aliceRes.json()).toMatchObject({ message: '只能退已选课程' });
     53|     const carolRes = await app.inject({ method: 'POST', url: `/courses…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected 200 to be 409 // Object.is equality

- Expected
+ Received

- 409
+ 200

 ❯ tests/drop.test.ts:87:34
     85|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
     86|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     87|     expect(aliceDrop.statusCode).toBe(409);
       |                                  ^
     88|     const carolDrop = await app.inject({ method: 'POST', url: `/course…
     89|     expect(carolDrop.statusCode).toBe(200);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
```
<!-- ev AC-3.2 mutation 2026-12-31T09:00 -->

### 变异 4 · 补位后不把候补记录改成 enrolled

- 改了什么：`src/use-cases/drop.ts` 把 `candidate.status = 'enrolled';` 改成 `candidate.status = 'waitlisted';`
- 预期：AC-3.1 变红（alice 没转正，`waitlist` 仍含 alice、`enrolledCount` 为 0）

```text
 ❯ tests/drop.test.ts (3 tests | 2 failed) 340ms
   ❯ 退课与候补自动补位 (3)
     × AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 282ms
     ✓ AC-3.2 非已选状态退课被拒 @ac AC-3.2 17ms
     × AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 39ms

 Test Files  1 failed (1)
      Tests  2 failed | 1 passed (3)
   Start at  09:00:15
   Duration  1.56s (import 63%, tests 28%, transform 9%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, …(1) }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
-   "enrolledCount": 1,
+   "enrolledCount": 0,
    "waitlist": [
+     "alice",
      "carol",
    ],
  }

 ❯ tests/drop.test.ts:33:27
     31|     expect(res.json()).toEqual({ status: 'dropped' });
     32|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     33|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     34|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     35|     expect(aliceDrop.statusCode).toBe(200);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, waitlist: [] }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
-   "enrolledCount": 1,
-   "waitlist": [],
+   "enrolledCount": 0,
+   "waitlist": [
+     "carol",
+   ],
  }

 ❯ tests/drop.test.ts:85:27
     83|     expect(res.json()).toEqual({ status: 'dropped' });
     84|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     85|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     86|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     87|     expect(aliceDrop.statusCode).toBe(409);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
```
<!-- ev AC-3.1 mutation 2026-12-31T09:00 -->

### 变异 5 · 退课时不把退课者置为 dropped

- 改了什么：`src/use-cases/drop.ts` 把 `record.status = 'dropped';` 改成 `record.status = 'enrolled';`
- 预期：AC-3.1 变红（bob 仍算已选，补位后 `enrolledCount` 为 2）

```text
 ❯ tests/drop.test.ts (3 tests | 2 failed) 354ms
   ❯ 退课与候补自动补位 (3)
     × AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 304ms
     ✓ AC-3.2 非已选状态退课被拒 @ac AC-3.2 17ms
     × AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 32ms

 Test Files  1 failed (1)
      Tests  2 failed | 1 passed (3)
   Start at  09:00:18
   Duration  1.56s (import 62%, tests 29%, transform 8%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, …(1) }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
-   "enrolledCount": 1,
+   "enrolledCount": 2,
    "waitlist": [
      "carol",
    ],
  }

 ❯ tests/drop.test.ts:33:27
     31|     expect(res.json()).toEqual({ status: 'dropped' });
     32|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     33|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     34|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     35|     expect(aliceDrop.statusCode).toBe(200);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, waitlist: [] }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
-   "enrolledCount": 1,
+   "enrolledCount": 2,
    "waitlist": [],
  }

 ❯ tests/drop.test.ts:85:27
     83|     expect(res.json()).toEqual({ status: 'dropped' });
     84|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     85|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     86|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     87|     expect(aliceDrop.statusCode).toBe(409);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
```
<!-- ev AC-3.1 mutation 2026-12-31T09:00 -->

### 变异 6 · 补位跳过超上限者时不置 expired（留在队列里）

- 改了什么：`src/use-cases/drop.ts` 把 `candidate.status = 'expired';` 改成 `candidate.status = 'waitlisted';`
- 预期：AC-3.3 变红（alice 仍留在 `waitlist`，`waitlist` 非空）

```text
 ❯ tests/drop.test.ts (3 tests | 1 failed) 400ms
   ❯ 退课与候补自动补位 (3)
     ✓ AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1 341ms
     ✓ AC-3.2 非已选状态退课被拒 @ac AC-3.2 14ms
     × AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3 43ms

 Test Files  1 failed (1)
      Tests  1 failed | 2 passed (3)
   Start at  09:00:20
   Duration  1.60s (import 59%, tests 32%, transform 8%, worker 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/drop.test.ts > 退课与候补自动补位 > AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3
AssertionError: expected { id: 1, name: '数据结构', …(4) } to match object { enrolledCount: 1, waitlist: [] }
(4 matching properties omitted from actual)

- Expected
+ Received

  {
    "enrolledCount": 1,
-   "waitlist": [],
+   "waitlist": [
+     "alice",
+   ],
  }

 ❯ tests/drop.test.ts:85:27
     83|     expect(res.json()).toEqual({ status: 'dropped' });
     84|     const detail = await app.inject({ method: 'GET', url: `/courses/${…
     85|     expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: …
       |                           ^
     86|     const aliceDrop = await app.inject({ method: 'POST', url: `/course…
     87|     expect(aliceDrop.statusCode).toBe(409);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-3.3 mutation 2026-12-31T09:00 -->

## 汇总

- 实现前红：`Test Files  2 failed | 4 passed (6)` / `Tests  3 failed | 12 passed (15)`（2026-12-31T08:55，新增 3 条验收测试 404、旧 12 条通过、unit drop 模块未实现）
- 实现后绿：`pnpm verify` → `Test Files  6 passed (6)` / `Tests  19 passed (19)`（2026-12-31T09:00）
- 变异 6 次全部被对应 AC 抓到并已逐字节改回：M1/M4/M5 → AC-3.1，M3 → AC-3.2，M2/M6 → AC-3.3
- 过程备注：实现后首跑 AC-3.1 时发现测试第 35 行断言写反（alice 补位后已是「已选」，再退课应 200 而非 409），已按 A1 判据改为 200；红证据不受影响（当时失败在第 30 行 404，未执行到该行），行号仍对齐 22/46/68

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
let app: App;

beforeEach(async () => { app = await createApp(':memory:'); });
afterEach(async () => { await app.close(); });

const admin = { 'x-user-id': 'admin' };
const alice = { 'x-user-id': 'alice' };
const bob = { 'x-user-id': 'bob' };

async function createCourse(name: string, capacity: number) {
  const res = await app.inject({ method: 'POST', url: '/courses', headers: admin, payload: { name, capacity } });
  expect(res.statusCode).toBe(201);
  return res.json() as { id: number };
}

describe('学生选课与候补', () => {
  it('AC-2.1 课程有空位时选课成功 @ac AC-2.1', async () => {
    const course = await createCourse('数据结构', 30);
    expect((await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: bob })).statusCode).toBe(201);
    const res = await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: alice });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ status: 'enrolled' });
    const detail = await app.inject({ method: 'GET', url: `/courses/${course.id}`, headers: admin });
    expect(detail.json()).toMatchObject({ enrolledCount: 2 });
  });

  it('AC-2.2 满员后进入候补队尾 @ac AC-2.2', async () => {
    const course = await createCourse('数据结构', 1);
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: bob });
    const res = await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: alice });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ status: 'waitlisted', position: 1 });
    const detail = await app.inject({ method: 'GET', url: `/courses/${course.id}`, headers: admin });
    expect(detail.json()).toMatchObject({ waitlist: ['alice'] });
  });

  it('AC-2.3 超过每人选课上限 8 门被拒 @ac AC-2.3', async () => {
    for (let i = 1; i <= 8; i++) {
      const c = await createCourse(`课程${i}`, 10);
      expect((await app.inject({ method: 'POST', url: `/courses/${c.id}/enroll`, headers: alice })).statusCode).toBe(201);
    }
    const ninth = await createCourse('课程9', 10);
    const res = await app.inject({ method: 'POST', url: `/courses/${ninth.id}/enroll`, headers: alice });
    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ message: '最多选 8 门' });
    const detail = await app.inject({ method: 'GET', url: `/courses/${ninth.id}`, headers: admin });
    expect(detail.json()).toMatchObject({ enrolledCount: 0, waitlist: [] });
  });
});

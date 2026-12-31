import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
let app: App;

beforeEach(async () => { app = await createApp(':memory:'); });
afterEach(async () => { await app.close(); });

const admin = { 'x-user-id': 'admin' };
const alice = { 'x-user-id': 'alice' };
const bob = { 'x-user-id': 'bob' };
const carol = { 'x-user-id': 'carol' };

async function createCourse(name: string, capacity: number) {
  const res = await app.inject({ method: 'POST', url: '/courses', headers: admin, payload: { name, capacity } });
  expect(res.statusCode).toBe(201);
  return res.json() as { id: number };
}

describe('退课与候补自动补位', () => {
  it('AC-3.1 退课释放名额并自动补位给候补队首 @ac AC-3.1', async () => {
    const course = await createCourse('数据结构', 1);
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: bob });
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: alice });
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: carol });
    const before = await app.inject({ method: 'GET', url: `/courses/${course.id}`, headers: admin });
    expect(before.json()).toMatchObject({ enrolledCount: 1, waitlist: ['alice', 'carol'] });
    const res = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: bob });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'dropped' });
    const detail = await app.inject({ method: 'GET', url: `/courses/${course.id}`, headers: admin });
    expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: ['carol'] });
    const aliceDrop = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: alice });
    expect(aliceDrop.statusCode).toBe(200);
    const bobDrop = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: bob });
    expect(bobDrop.statusCode).toBe(409);
  });







  it('AC-3.2 非已选状态退课被拒 @ac AC-3.2', async () => {
    const course = await createCourse('数据结构', 1);
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: bob });
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: alice });
    const aliceRes = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: alice });
    expect(aliceRes.statusCode).toBe(409);
    expect(aliceRes.json()).toMatchObject({ message: '只能退已选课程' });
    const carolRes = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: carol });
    expect(carolRes.statusCode).toBe(409);
    expect(carolRes.json()).toMatchObject({ message: '只能退已选课程' });
    const detail = await app.inject({ method: 'GET', url: `/courses/${course.id}`, headers: admin });
    expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: ['alice'] });
  });









  it('AC-3.3 补位跳过超上限候补者并顺延 @ac AC-3.3', async () => {
    const course = await createCourse('数据结构', 1);
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: bob });
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: alice });
    await app.inject({ method: 'POST', url: `/courses/${course.id}/enroll`, headers: carol });
    for (let i = 1; i <= 8; i++) {
      const c = await createCourse(`已选课程${i}`, 10);
      const r = await app.inject({ method: 'POST', url: `/courses/${c.id}/enroll`, headers: alice });
      expect(r.statusCode).toBe(201);
    }
    const carolCourse = await createCourse('carol 已选课', 10);
    const cr = await app.inject({ method: 'POST', url: `/courses/${carolCourse.id}/enroll`, headers: carol });
    expect(cr.statusCode).toBe(201);
    const res = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: bob });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'dropped' });
    const detail = await app.inject({ method: 'GET', url: `/courses/${course.id}`, headers: admin });
    expect(detail.json()).toMatchObject({ enrolledCount: 1, waitlist: [] });
    const aliceDrop = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: alice });
    expect(aliceDrop.statusCode).toBe(409);
    const carolDrop = await app.inject({ method: 'POST', url: `/courses/${course.id}/drop`, headers: carol });
    expect(carolDrop.statusCode).toBe(200);
  });
});

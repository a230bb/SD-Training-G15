import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
let app: App;

beforeEach(async () => { app = await createApp(':memory:'); });
afterEach(async () => { await app.close(); });

const admin = { 'x-user-id': 'admin' };

describe('课程管理', () => {
  it('AC-1.1 管理员建课设容量成功 @ac AC-1.1', async () => {
    const res = await app.inject({ method: 'POST', url: '/courses', headers: admin, payload: { name: '数据结构', capacity: 30 } });
    expect(res.statusCode).toBe(201);
    const created = res.json();
    expect(created).toMatchObject({ name: '数据结构', capacity: 30, status: 'open' });
    expect(Number.isInteger(created.id)).toBe(true);
    const list = await app.inject({ method: 'GET', url: '/courses', headers: admin });
    expect(list.statusCode).toBe(200);
    expect(list.json()).toHaveLength(1);
    expect(list.json()[0]).toMatchObject({ name: '数据结构', capacity: 30, status: 'open' });
  });
  it('AC-1.2 非法容量被拒绝创建 @ac AC-1.2', async () => {
    for (const capacity of [0, -1, 301, 1.5]) {
      const res = await app.inject({ method: 'POST', url: '/courses', headers: admin, payload: { name: '数据结构', capacity } });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toMatchObject({ message: '容量必须为 1 到 300 之间的整数' });
    }
    const list = await app.inject({ method: 'GET', url: '/courses', headers: admin });
    expect(list.json()).toHaveLength(0);
  });
});

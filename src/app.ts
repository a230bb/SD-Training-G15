import Fastify from 'fastify';
import { createDataSource } from './infra/data-source';
import { findUser } from './domain/auth';
import { createCourse, getCourseDetail, listCourses } from './use-cases/courses';
import { enroll } from './use-cases/enroll';
import { drop } from './use-cases/drop';

/** Web 入口：持有 DataSource，返回 Fastify 实例（验收测试走 inject 与 close）。 */
export async function createApp(database = ':memory:') {
  const ds = createDataSource(database);
  await ds.initialize();
  const app = Fastify();

  const currentUser = (headers: Record<string, unknown>) => findUser(headers['x-user-id']);

  app.post('/courses', async (request, reply) => {
    const user = currentUser(request.headers);
    if (!user) return reply.code(401).send({ message: '未登录' });
    if (user.role !== 'admin') return reply.code(403).send({ message: '无权限' });
    const result = await createCourse(ds, request.body);
    if (!result.ok) return reply.code(result.statusCode).send({ message: result.message });
    const { id, name, capacity, status } = result.course;
    return reply.code(201).send({ id, name, capacity, status });
  });

  app.get('/courses', async () => {
    const courses = await listCourses(ds);
    return courses.map(({ id, name, capacity, status }) => ({ id, name, capacity, status }));
  });

  app.get<{ Params: { id: string } }>('/courses/:id', async (request, reply) => {
    const detail = await getCourseDetail(ds, Number(request.params.id));
    if (!detail) return reply.code(404).send({ message: '课程不存在' });
    return detail;
  });

  app.post<{ Params: { id: string } }>('/courses/:id/enroll', async (request, reply) => {
    const user = currentUser(request.headers);
    if (!user) return reply.code(401).send({ message: '未登录' });
    if (user.role !== 'student') return reply.code(403).send({ message: '无权限' });
    const result = await enroll(ds, user.userId, Number(request.params.id));
    if (!result.ok) return reply.code(result.statusCode).send({ message: result.message });
    return reply.code(201).send({ status: result.status, position: result.position });
  });

  app.post<{ Params: { id: string } }>('/courses/:id/drop', async (request, reply) => {
    const user = currentUser(request.headers);
    if (!user) return reply.code(401).send({ message: '未登录' });
    if (user.role !== 'student') return reply.code(403).send({ message: '无权限' });
    const result = await drop(ds, user.userId, Number(request.params.id));
    if (!result.ok) return reply.code(result.statusCode).send({ message: result.message });
    return reply.code(200).send({ status: 'dropped' });
  });

  app.addHook('onClose', async () => { await ds.destroy(); });
  return app;
}

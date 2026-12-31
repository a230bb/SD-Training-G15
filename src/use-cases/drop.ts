import type { DataSource } from 'typeorm';
import { Course } from '../entities/Course';
import { Enrollment } from '../entities/Enrollment';
import { decideDrop, decideRefill } from '../domain/drop';

export type DropResult =
  | { ok: true }
  | { ok: false; statusCode: number; message: string };

/** 退课 + 自动补位：整段包在一个事务里 */
export async function drop(ds: DataSource, userId: string, courseId: number): Promise<DropResult> {
  return ds.transaction(async (manager) => {
    const course = await manager.findOne(Course, { where: { id: courseId } });
    if (!course) return { ok: false, statusCode: 404, message: '课程不存在' } as DropResult;

    const record = await manager.findOne(Enrollment, { where: { courseId, userId } });
    if (!record) return { ok: false, statusCode: 409, message: '只能退已选课程' } as DropResult;
    const decision = decideDrop(record.status);
    if (decision.kind === 'error') {
      return { ok: false, statusCode: decision.statusCode, message: decision.message } as DropResult;
    }

    record.status = 'dropped';
    await manager.save(record);

    // 从候补队首开始补位：未达上限者转正；已达上限者置为失效并顺延下一位
    const queue = await manager.find(Enrollment, {
      where: { courseId, status: 'waitlisted' },
      order: { id: 'ASC' },
    });
    for (const candidate of queue) {
      const enrolledCount = await manager.count(Enrollment, {
        where: { userId: candidate.userId, status: 'enrolled' },
      });
      if (decideRefill(enrolledCount) === 'promote') {
        candidate.status = 'enrolled';
        await manager.save(candidate);
        break;
      }
      candidate.status = 'expired';
      await manager.save(candidate);
    }

    return { ok: true } as DropResult;
  });
}

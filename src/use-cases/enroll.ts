import type { DataSource } from 'typeorm';
import { Course } from '../entities/Course';
import { Enrollment } from '../entities/Enrollment';
import { decideEnrollment } from '../domain/enrollment';

export type EnrollResult =
  | { ok: true; status: 'enrolled' | 'waitlisted'; position: number | null }
  | { ok: false; statusCode: number; message: string };

export async function enroll(ds: DataSource, userId: string, courseId: number): Promise<EnrollResult> {
  return ds.transaction(async (manager) => {
    const course = await manager.findOne(Course, { where: { id: courseId } });
    if (!course) return { ok: false, statusCode: 404, message: '课程不存在' } as EnrollResult;
    const enrolledCount = await manager.count(Enrollment, { where: { courseId, status: 'enrolled' } });
    const waitlistLength = await manager.count(Enrollment, { where: { courseId, status: 'waitlisted' } });
    const studentEnrolledCount = await manager.count(Enrollment, { where: { userId, status: 'enrolled' } });
    const decision = decideEnrollment({ enrolledCount, capacity: course.capacity, waitlistLength, studentEnrolledCount });
    if (decision.kind === 'error') {
      return { ok: false, statusCode: decision.statusCode, message: decision.message } as EnrollResult;
    }
    const record = manager.create(Enrollment, { courseId, userId, status: decision.status });
    await manager.save(record);
    return { ok: true, status: decision.status, position: decision.position } as EnrollResult;
  });
}

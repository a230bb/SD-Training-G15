import type { DataSource } from 'typeorm';
import { Course } from '../entities/Course';
import { Enrollment } from '../entities/Enrollment';
import { parseNewCourse } from '../domain/course';

export type CreateCourseResult =
  | { ok: true; course: Course }
  | { ok: false; statusCode: number; message: string };

export async function createCourse(ds: DataSource, input: unknown): Promise<CreateCourseResult> {
  const parsed = parseNewCourse(input);
  if (!parsed.ok) return { ok: false, statusCode: 400, message: parsed.message };
  const course = ds.manager.create(Course, { name: parsed.value.name, capacity: parsed.value.capacity, status: 'open' });
  await ds.manager.save(course);
  return { ok: true, course };
}

export async function listCourses(ds: DataSource): Promise<Course[]> {
  return ds.manager.find(Course, { order: { id: 'ASC' } });
}

export interface CourseDetail {
  id: number;
  name: string;
  capacity: number;
  status: string;
  enrolledCount: number;
  waitlist: string[];
}

export async function getCourseDetail(ds: DataSource, courseId: number): Promise<CourseDetail | null> {
  const course = await ds.manager.findOne(Course, { where: { id: courseId } });
  if (!course) return null;
  const enrolled = await ds.manager.find(Enrollment, { where: { courseId, status: 'enrolled' } });
  const waiting = await ds.manager.find(Enrollment, { where: { courseId, status: 'waitlisted' }, order: { id: 'ASC' } });
  return {
    id: course.id,
    name: course.name,
    capacity: course.capacity,
    status: course.status,
    enrolledCount: enrolled.length,
    waitlist: waiting.map((e) => e.userId),
  };
}

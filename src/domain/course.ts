import { z } from 'zod';
import { limits } from './config';

export const CAPACITY_MESSAGE = `容量必须为 1 到 ${limits.maxCourseCapacity} 之间的整数`;
export const EMPTY_NAME_MESSAGE = '课程名不能为空';

const courseSchema = z.object({
  name: z.string().trim().min(1),
  capacity: z.number().int().min(1).max(limits.maxCourseCapacity),
});

export type NewCourse = { name: string; capacity: number };

export function parseNewCourse(input: unknown): { ok: true; value: NewCourse } | { ok: false; message: string } {
  const parsed = courseSchema.safeParse(input);
  if (parsed.success) return { ok: true, value: { name: parsed.data.name, capacity: parsed.data.capacity } };
  const capacityIssue = parsed.error.issues.some((i) => i.path[0] === 'capacity');
  return { ok: false, message: capacityIssue ? CAPACITY_MESSAGE : EMPTY_NAME_MESSAGE };
}

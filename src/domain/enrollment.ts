import { limits } from './config';

export type EnrollmentDecision =
  | { kind: 'ok'; status: 'enrolled' | 'waitlisted'; position: number | null }
  | { kind: 'error'; statusCode: number; message: string };

export interface EnrollmentInput {
  enrolledCount: number;
  capacity: number;
  waitlistLength: number;
  studentEnrolledCount: number;
}

/** 选课规则：先判每人已选上限（只算已选），再判容量（有空位→已选，满员→候补队尾） */
export function decideEnrollment(input: EnrollmentInput): EnrollmentDecision {
  if (input.studentEnrolledCount >= limits.maxCoursesPerStudent) {
    return { kind: 'error', statusCode: 409, message: `最多选 ${limits.maxCoursesPerStudent} 门` };
  }
  if (input.enrolledCount < input.capacity) {
    return { kind: 'ok', status: 'enrolled', position: null };
  }
  return { kind: 'ok', status: 'waitlisted', position: input.waitlistLength + 1 };
}

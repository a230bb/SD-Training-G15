import { limits } from './config';

export type DropDecision =
  | { kind: 'ok' }
  | { kind: 'error'; statusCode: number; message: string };

/** 退课规则：只有「已选」状态的学生可以退课，其余（候补 / 已退 / 已失效 / 无记录）一律 409 拒绝 */
export function decideDrop(status: string | null | undefined): DropDecision {
  if (status === 'enrolled') return { kind: 'ok' };
  return { kind: 'error', statusCode: 409, message: '只能退已选课程' };
}

export type RefillDecision = 'promote' | 'expire';

/** 补位规则：候补者已选门数未达上限（< 8）→ 转正；已达上限 → 失效并顺延 */
export function decideRefill(candidateEnrolledCount: number): RefillDecision {
  return candidateEnrolledCount < limits.maxCoursesPerStudent ? 'promote' : 'expire';
}

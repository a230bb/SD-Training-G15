import { describe, expect, it } from 'vitest';
import { decideEnrollment } from '../../src/domain/enrollment';

describe('选课规则判定', () => {
  it('未满员 → 已选', () => {
    expect(decideEnrollment({ enrolledCount: 1, capacity: 30, waitlistLength: 0, studentEnrolledCount: 1 }))
      .toEqual({ kind: 'ok', status: 'enrolled', position: null });
  });

  it('恰好满员（已选人数 = 容量）→ 候补，位置 = 当前候补人数 + 1', () => {
    expect(decideEnrollment({ enrolledCount: 1, capacity: 1, waitlistLength: 0, studentEnrolledCount: 0 }))
      .toEqual({ kind: 'ok', status: 'waitlisted', position: 1 });
    expect(decideEnrollment({ enrolledCount: 1, capacity: 1, waitlistLength: 2, studentEnrolledCount: 0 }))
      .toEqual({ kind: 'ok', status: 'waitlisted', position: 3 });
  });

  it('已选满 8 门 → 拒绝（409 最多选 8 门）', () => {
    expect(decideEnrollment({ enrolledCount: 0, capacity: 10, waitlistLength: 0, studentEnrolledCount: 8 }))
      .toEqual({ kind: 'error', statusCode: 409, message: '最多选 8 门' });
  });

  it('已选 7 门仍可选第 8 门', () => {
    expect(decideEnrollment({ enrolledCount: 0, capacity: 10, waitlistLength: 0, studentEnrolledCount: 7 }))
      .toEqual({ kind: 'ok', status: 'enrolled', position: null });
  });
});

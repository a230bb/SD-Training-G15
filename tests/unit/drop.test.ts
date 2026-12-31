import { describe, expect, it } from 'vitest';
import { decideDrop, decideRefill } from '../../src/domain/drop';

describe('退课与补位规则判定', () => {
  it('已选状态可以退课', () => {
    expect(decideDrop('enrolled')).toEqual({ kind: 'ok' });
  });

  it('候补 / 退课 / 失效 / 无记录 → 409 只能退已选课程', () => {
    for (const status of ['waitlisted', 'dropped', 'expired', null, undefined] as const) {
      expect(decideDrop(status)).toEqual({ kind: 'error', statusCode: 409, message: '只能退已选课程' });
    }
  });

  it('候补者已选 7 门（未达上限）→ 转正', () => {
    expect(decideRefill(7)).toBe('promote');
    expect(decideRefill(0)).toBe('promote');
  });

  it('候补者已选 8 门及以上（达上限）→ 失效并顺延', () => {
    expect(decideRefill(8)).toBe('expire');
    expect(decideRefill(9)).toBe('expire');
  });
});

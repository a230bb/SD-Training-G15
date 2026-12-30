import { describe, expect, it } from 'vitest';
import { parseNewCourse } from '../../src/domain/course';

describe('课程输入校验', () => {
  it('合法容量 1 与 300 被接受', () => {
    expect(parseNewCourse({ name: '数据结构', capacity: 1 })).toEqual({ ok: true, value: { name: '数据结构', capacity: 1 } });
    expect(parseNewCourse({ name: '数据结构', capacity: 300 })).toEqual({ ok: true, value: { name: '数据结构', capacity: 300 } });
  });

  it('容量 0、-1、301、1.5 被拒并返回统一中文提示', () => {
    for (const capacity of [0, -1, 301, 1.5]) {
      expect(parseNewCourse({ name: '数据结构', capacity })).toEqual({ ok: false, message: '容量必须为 1 到 300 之间的整数' });
    }
  });

  it('课程名为空被拒', () => {
    expect(parseNewCourse({ name: '', capacity: 10 })).toEqual({ ok: false, message: '课程名不能为空' });
  });
});

import { DataSource } from 'typeorm';
import { Course } from '../entities/Course';
import { Enrollment } from '../entities/Enrollment';

/**
 * 唯一的数据源组装处。实体类随每轮已签字的 AC 增量追加到 entities 数组，
 * synchronize: true 由实体类自动建表；禁止 dropSchema。
 */
export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [Course, Enrollment],
    synchronize: true,
    dropSchema: false,
  });
}

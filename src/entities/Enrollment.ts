import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

export type EnrollmentStatus = 'enrolled' | 'waitlisted' | 'dropped' | 'expired';

@Entity('enrollments')
@Index(['courseId', 'userId'], { unique: true })
export class Enrollment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  courseId!: number;

  @Column('varchar', { length: 50 })
  userId!: string;

  @Column('varchar', { length: 20 })
  status!: EnrollmentStatus;
}

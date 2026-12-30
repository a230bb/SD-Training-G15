import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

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
  status!: string;
}

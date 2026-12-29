import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('bible_college_applications')
export class BibleCollegeApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  full_name: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 50 })
  phone: string;

  @Column({ type: 'varchar', length: 50 })
  date_of_birth: string;

  @Column({ type: 'varchar', length: 50 })
  gender: string;

  @Column({ type: 'varchar', length: 100 })
  education_level: string;

  @Column({ type: 'varchar', length: 200 })
  program_interest: string;

  @Column({ type: 'varchar', length: 100 })
  learning_mode: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  church_name?: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'text', nullable: true })
  additional_info?: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'reviewed', 'accepted', 'rejected'],
    default: 'pending',
  })
  @Index()
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';

  @CreateDateColumn()
  submitted_at: Date;
}

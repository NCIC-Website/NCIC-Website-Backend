import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('admins')
export class Admin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  first_name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  middle_name?: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({
    type: 'enum',
    enum: ['superAdmin', 'admin', 'abc'],
    default: 'admin',
  })
  role: 'superAdmin' | 'admin' | 'abc';

  @Column({
    type: 'enum',
    enum: ['active', 'inactive'],
    default: 'active',
  })
  status: 'active' | 'inactive';

  @Column({ type: 'varchar', length: 10, nullable: true })
  otp?: string;

  @Column({ type: 'timestamp', nullable: true })
  otp_expires?: Date;

  @CreateDateColumn()
  created_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  last_login?: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

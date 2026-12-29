import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('devotionals')
export class Devotional {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // English fields (optional)
  @Column({ type: 'varchar', length: 500, nullable: true })
  title_en?: string;

  @Column({ type: 'text', nullable: true })
  verse_reference_en?: string;

  @Column({ type: 'text', nullable: true })
  verse_text_en?: string;

  @Column({ type: 'text', nullable: true })
  devotional_note_en?: string;

  @Column({ type: 'text', nullable: true })
  confession_en?: string;

  // Amharic fields (required)
  @Column({ type: 'varchar', length: 500 })
  title_am: string;

  @Column({ type: 'text' })
  verse_reference_am: string;

  @Column({ type: 'text' })
  verse_text_am: string;

  @Column({ type: 'text' })
  devotional_note_am: string;

  @Column({ type: 'text' })
  confession_am: string;

  // Common fields
  @Column({ type: 'varchar', length: 200, default: 'Ark Devotional Team' })
  author: string;

  @Column({ type: 'simple-array', nullable: true })
  tags?: string[];

  @Column({ type: 'boolean', default: false })
  @Index()
  is_published: boolean;

  @Column({ type: 'timestamp', nullable: true })
  publish_date?: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

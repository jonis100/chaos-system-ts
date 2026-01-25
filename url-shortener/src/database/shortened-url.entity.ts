import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('shortened_urls')
export class ShortenedUrl {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  original_url: string;

  @Index('idx_short_code')
  @Column({ type: 'varchar', length: 8, unique: true, nullable: false })
  short_code: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  @Index('idx_created_at')
  created_at: Date;

  @Column({ type: 'integer', default: 0 })
  access_count: number;
}

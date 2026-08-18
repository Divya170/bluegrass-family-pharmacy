import { Column, Entity, OneToMany, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ServiceDetail } from './service-detail.entity';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  /** Short uppercase eyebrow shown above the heading, e.g. "Prescriptions". */
  @Column()
  tag: string;

  @Column({ type: 'text' })
  shortDescription: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'text' })
  benefit: string;

  /** Label rendered inside the photo placeholder slot. */
  @Column({ default: '' })
  photoLabel: string;

  /** Amber "To confirm — …" chip inside the details panel. Null hides the chip. */
  @Column({ type: 'text', nullable: true })
  pendingNote: string | null;

  @Column({ default: false })
  isCore: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @OneToMany(() => ServiceDetail, (detail) => detail.service, { cascade: true, eager: true })
  details: ServiceDetail[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

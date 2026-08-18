import { Column, Entity, Index, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export const REFILL_STATUSES = [
  'received',
  'in_review',
  'awaiting_prescriber',
  'ready',
  'completed',
  'cancelled',
] as const;

export type RefillStatus = (typeof REFILL_STATUSES)[number];

@Entity('refill_requests')
export class RefillRequest {
  @PrimaryGeneratedColumn()
  id: number;

  /** Human-quotable reference, e.g. BFP-7K3QD2. Shown on the success screen. */
  @Index({ unique: true })
  @Column()
  reference: string;

  @Column()
  patientName: string;

  /** Free text as typed (MM / DD / YYYY); optional, used only to match a record. */
  @Column({ default: '' })
  dateOfBirth: string;

  @Column()
  phone: string;

  /** Normalised digits, used for duplicate detection and search. */
  @Column({ default: '' })
  phoneDigits: string;

  @Column({ default: '' })
  email: string;

  /** Medication name or Rx number from the label. */
  @Column({ type: 'text' })
  prescription: string;

  @Column({ type: 'text', default: '' })
  notes: string;

  @Column({ default: 'Phone call' })
  preferredContactMethod: string;

  @Column({ type: 'varchar', default: 'received' })
  status: RefillStatus;

  /** Internal staff note attached to the most recent status change. */
  @Column({ type: 'text', default: '' })
  statusNote: string;

  /** True when the submitted text looked like it contained health details. */
  @Column({ default: false })
  flaggedForPhi: boolean;

  @Column({ type: 'datetime', nullable: true })
  reviewedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

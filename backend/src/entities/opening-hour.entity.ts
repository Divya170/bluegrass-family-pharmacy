import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('opening_hours')
export class OpeningHour {
  @PrimaryGeneratedColumn()
  id: number;

  /** e.g. "Mon – Fri" */
  @Column()
  days: string;

  /** e.g. "9:00 AM – 6:00 PM" or "To confirm" */
  @Column({ default: 'To confirm' })
  time: string;

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ default: true })
  isActive: boolean;
}

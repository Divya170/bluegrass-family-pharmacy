import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Options for "How should we reach you?" on the refill form. */
@Entity('contact_methods')
export class ContactMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  label: string;

  @Column({ default: false })
  isDefault: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

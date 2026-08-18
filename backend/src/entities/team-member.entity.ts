import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('team_members')
export class TeamMember {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 'Team member name' })
  name: string;

  @Column({ default: 'Role — to confirm' })
  role: string;

  @Column({ default: '' })
  photoLabel: string;

  /** Unconfirmed slots render in the muted placeholder colour, as in the source design. */
  @Column({ default: false })
  isConfirmed: boolean;

  @Column({ default: true })
  isPublished: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

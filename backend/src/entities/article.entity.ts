import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type ArticleStatus = 'draft' | 'in_review' | 'published';

/**
 * Pharmacist-authored guides. Health content must never publish unreviewed, so
 * the status ladder is enforced in the service layer rather than the UI.
 */
@Entity('articles')
export class Article {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  blurb: string;

  @Column({ type: 'text', default: '' })
  body: string;

  @Column({ type: 'varchar', default: 'draft' })
  status: ArticleStatus;

  /** Shown on the card while the article is not yet live. */
  @Column({ default: 'Draft slot — needs pharmacist authoring & review' })
  statusNote: string;

  /** Name of the licensed pharmacist who signed off. Required to publish. */
  @Column({ type: 'varchar', nullable: true })
  reviewedBy: string | null;

  @Column({ type: 'datetime', nullable: true })
  reviewedAt: Date | null;

  @Column({ default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

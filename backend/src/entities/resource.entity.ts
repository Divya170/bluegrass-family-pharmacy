import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/** Vetted external health links (MedlinePlus, CDC, FDA…). */
@Entity('resources')
export class Resource {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  blurb: string;

  /** Display host, e.g. "medlineplus.gov". */
  @Column()
  source: string;

  @Column()
  href: string;

  /** Featured links are mirrored into the home page "Trustworthy places to start" grid. */
  @Column({ default: false })
  isFeatured: boolean;

  @Column({ default: true })
  isPublished: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

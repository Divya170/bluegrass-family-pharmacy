import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/**
 * Singleton row holding every piece of pharmacy contact/identity information.
 * The original HTML received these as component props; here they are editable data.
 */
@Entity('site_settings')
export class SiteSetting {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 'Bluegrass Family Pharmacy' })
  pharmacyName: string;

  @Column({ default: 'Louisville, Kentucky' })
  locationLabel: string;

  @Column({ default: 'An independent community pharmacy in Louisville, Kentucky.' })
  footerTagline: string;

  /** Empty string means "To confirm" placeholders render across the site. */
  @Column({ default: '' })
  phone: string;

  @Column({ default: '' })
  email: string;

  @Column({ default: '' })
  addressLine: string;

  /** Secure refill portal. Empty renders the dashed "to confirm" panel instead. */
  @Column({ default: '' })
  portalUrl: string;

  @Column({ default: 'Bluegrass Family Pharmacy Louisville KY' })
  mapQueryFallback: string;

  @Column({ default: true })
  showReviewBanner: boolean;

  @Column({ default: 'Items tagged To confirm need pharmacy-verified content before launch.' })
  reviewBannerText: string;

  @Column({ default: true })
  stickyMobileBar: boolean;

  @Column({ default: 'Holiday hours may differ — call ahead if you\u2019re unsure.' })
  holidayNote: string;

  @Column({ default: '© 2026 Bluegrass Family Pharmacy. All rights reserved.' })
  copyrightLine: string;

  @UpdateDateColumn()
  updatedAt: Date;
}

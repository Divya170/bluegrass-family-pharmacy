import { Injectable } from '@nestjs/common';
import { HoursService } from '../hours/hours.service';
import { SettingsService } from '../settings/settings.service';

/** Navigation is data so the footer, header and mobile menu can never drift apart. */
const NAV_ITEMS = [
  { label: 'Home', shortLabel: 'Home', href: '/' },
  { label: 'Services', shortLabel: 'Services', href: '/services' },
  { label: 'About', shortLabel: 'About', href: '/about' },
  { label: 'Health Resources', shortLabel: 'Resources', href: '/resources' },
  { label: 'FAQ', shortLabel: 'FAQ', href: '/faq' },
  { label: 'Contact', shortLabel: 'Contact', href: '/contact' },
];

@Injectable()
export class SiteService {
  constructor(
    private readonly settings: SettingsService,
    private readonly hours: HoursService,
  ) {}

  /** One request supplies everything the shared layout needs. */
  async bootstrap() {
    const [settings, hours] = await Promise.all([
      this.settings.getPublic(),
      this.hours.findPublic(),
    ]);
    return { settings, hours, nav: NAV_ITEMS };
  }
}

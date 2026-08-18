import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteSetting } from '../../entities/site-setting.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

const TO_CONFIRM = 'To confirm';

/** Everything the header, footer and contact blocks need, pre-resolved. */
export interface PublicSettings extends SiteSetting {
  phoneKnown: boolean;
  phoneLine: string;
  callHref: string;
  callLabel: string;
  callShort: string;
  callSub: string;
  emailLine: string;
  emailHref: string;
  addressDisplay: string;
  directionsHref: string;
  hasPortal: boolean;
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SiteSetting) private readonly repo: Repository<SiteSetting>,
  ) {}

  /** The settings row is a singleton; create it on demand if seeding was skipped. */
  async getRaw(): Promise<SiteSetting> {
    const existing = await this.repo.findOne({ where: {}, order: { id: 'ASC' } });
    if (existing) return existing;
    return this.repo.save(this.repo.create({}));
  }

  async getPublic(): Promise<PublicSettings> {
    return this.decorate(await this.getRaw());
  }

  async update(dto: UpdateSettingsDto): Promise<PublicSettings> {
    const current = await this.getRaw();
    Object.assign(current, dto);
    return this.decorate(await this.repo.save(current));
  }

  /**
   * Mirrors the presentation rules from the approved design: unknown contact
   * details degrade to "to confirm" copy instead of rendering an empty link.
   */
  private decorate(settings: SiteSetting): PublicSettings {
    const phone = (settings.phone || '').trim();
    const email = (settings.email || '').trim();
    const address = (settings.addressLine || '').trim();
    const portalUrl = (settings.portalUrl || '').trim();
    const phoneKnown = phone.length > 0;

    return {
      ...settings,
      phoneKnown,
      phoneLine: phoneKnown ? phone : `Phone number ${TO_CONFIRM.toLowerCase()}`,
      callHref: phoneKnown ? `tel:${phone.replace(/[^0-9+]/g, '')}` : '/contact',
      callLabel: phoneKnown ? `Call ${phone}` : 'Call the pharmacy',
      callShort: phoneKnown ? phone : 'Call us',
      callSub: phoneKnown ? phone : 'Number to confirm',
      emailLine: email || 'Email address to confirm',
      emailHref: email ? `mailto:${email}` : '/contact',
      addressDisplay: address || `Street address to confirm — ${settings.locationLabel}`,
      directionsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        address || settings.mapQueryFallback,
      )}`,
      hasPortal: portalUrl.length > 0,
    };
  }
}

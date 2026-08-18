import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../entities/article.entity';
import { ContactMethod } from '../entities/contact-method.entity';
import { Faq } from '../entities/faq.entity';
import { OpeningHour } from '../entities/opening-hour.entity';
import { Resource } from '../entities/resource.entity';
import { Service } from '../entities/service.entity';
import { ServiceDetail } from '../entities/service-detail.entity';
import { SiteSetting } from '../entities/site-setting.entity';
import { TeamMember } from '../entities/team-member.entity';
import {
  ARTICLE_SEED,
  CONTACT_METHOD_SEED,
  FAQ_SEED,
  HOURS_SEED,
  RESOURCE_SEED,
  SERVICE_SEED,
  TEAM_SEED,
} from './seed-data';

/**
 * Idempotent seeding: each table is only populated when empty, so restarting the
 * API never overwrites content the pharmacy has edited through the admin area.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Seed');

  constructor(
    @InjectRepository(SiteSetting) private readonly settings: Repository<SiteSetting>,
    @InjectRepository(OpeningHour) private readonly hours: Repository<OpeningHour>,
    @InjectRepository(Service) private readonly services: Repository<Service>,
    @InjectRepository(ServiceDetail) private readonly details: Repository<ServiceDetail>,
    @InjectRepository(Faq) private readonly faqs: Repository<Faq>,
    @InjectRepository(Resource) private readonly resources: Repository<Resource>,
    @InjectRepository(Article) private readonly articles: Repository<Article>,
    @InjectRepository(TeamMember) private readonly team: Repository<TeamMember>,
    @InjectRepository(ContactMethod) private readonly contactMethods: Repository<ContactMethod>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.run();
  }

  async run(): Promise<void> {
    await this.seedSettings();
    await this.seedHours();
    await this.seedServices();
    await this.seedFaqs();
    await this.seedResources();
    await this.seedArticles();
    await this.seedTeam();
    await this.seedContactMethods();
  }

  private async seedSettings(): Promise<void> {
    if ((await this.settings.count()) > 0) return;
    await this.settings.save(this.settings.create({}));
    this.logger.log('Seeded site settings');
  }

  private async seedHours(): Promise<void> {
    if ((await this.hours.count()) > 0) return;
    await this.hours.save(
      HOURS_SEED.map((row, index) => this.hours.create({ ...row, sortOrder: index })),
    );
    this.logger.log(`Seeded ${HOURS_SEED.length} opening-hour rows`);
  }

  private async seedServices(): Promise<void> {
    if ((await this.services.count()) > 0) return;
    for (const [index, seed] of SERVICE_SEED.entries()) {
      const { details, ...rest } = seed;
      const service = await this.services.save(
        this.services.create({ ...rest, sortOrder: index }),
      );
      await this.details.save(
        details.map((text, order) =>
          this.details.create({ text, sortOrder: order, serviceId: service.id }),
        ),
      );
    }
    this.logger.log(`Seeded ${SERVICE_SEED.length} services`);
  }

  private async seedFaqs(): Promise<void> {
    if ((await this.faqs.count()) > 0) return;
    await this.faqs.save(FAQ_SEED.map((row, index) => this.faqs.create({ ...row, sortOrder: index })));
    this.logger.log(`Seeded ${FAQ_SEED.length} FAQs`);
  }

  private async seedResources(): Promise<void> {
    if ((await this.resources.count()) > 0) return;
    await this.resources.save(
      RESOURCE_SEED.map((row, index) => this.resources.create({ ...row, sortOrder: index })),
    );
    this.logger.log(`Seeded ${RESOURCE_SEED.length} resources`);
  }

  private async seedArticles(): Promise<void> {
    if ((await this.articles.count()) > 0) return;
    await this.articles.save(
      ARTICLE_SEED.map((row, index) =>
        this.articles.create({ ...row, sortOrder: index, status: 'draft' as const }),
      ),
    );
    this.logger.log(`Seeded ${ARTICLE_SEED.length} draft articles`);
  }

  private async seedTeam(): Promise<void> {
    if ((await this.team.count()) > 0) return;
    await this.team.save(TEAM_SEED.map((row, index) => this.team.create({ ...row, sortOrder: index })));
    this.logger.log(`Seeded ${TEAM_SEED.length} team slots`);
  }

  private async seedContactMethods(): Promise<void> {
    if ((await this.contactMethods.count()) > 0) return;
    await this.contactMethods.save(
      CONTACT_METHOD_SEED.map((row, index) =>
        this.contactMethods.create({ ...row, sortOrder: index }),
      ),
    );
    this.logger.log(`Seeded ${CONTACT_METHOD_SEED.length} contact methods`);
  }
}

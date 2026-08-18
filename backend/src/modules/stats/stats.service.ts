import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../../entities/article.entity';
import { Faq } from '../../entities/faq.entity';
import { RefillRequest, REFILL_STATUSES } from '../../entities/refill-request.entity';
import { Resource } from '../../entities/resource.entity';
import { Service } from '../../entities/service.entity';
import { TeamMember } from '../../entities/team-member.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(RefillRequest) private readonly requests: Repository<RefillRequest>,
    @InjectRepository(Service) private readonly services: Repository<Service>,
    @InjectRepository(Faq) private readonly faqs: Repository<Faq>,
    @InjectRepository(Resource) private readonly resources: Repository<Resource>,
    @InjectRepository(Article) private readonly articles: Repository<Article>,
    @InjectRepository(TeamMember) private readonly team: Repository<TeamMember>,
  ) {}

  async overview() {
    const byStatus: Record<string, number> = {};
    for (const status of REFILL_STATUSES) {
      byStatus[status] = await this.requests.count({ where: { status } });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const all = await this.requests.find({ select: { createdAt: true, flaggedForPhi: true } });

    return {
      refillRequests: {
        total: all.length,
        today: all.filter((row) => row.createdAt >= startOfToday).length,
        flagged: all.filter((row) => row.flaggedForPhi).length,
        needsAttention: byStatus.received + byStatus.in_review + byStatus.awaiting_prescriber,
        byStatus,
      },
      content: {
        services: await this.services.count(),
        activeServices: await this.services.count({ where: { isActive: true } }),
        faqs: await this.faqs.count(),
        publishedFaqs: await this.faqs.count({ where: { isPublished: true } }),
        resources: await this.resources.count(),
        articles: await this.articles.count(),
        publishedArticles: await this.articles.count({ where: { status: 'published' } }),
        teamMembers: await this.team.count(),
        unconfirmedTeamMembers: await this.team.count({ where: { isConfirmed: false } }),
      },
    };
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from '../../entities/service.entity';
import { ServiceDetail } from '../../entities/service-detail.entity';
import { CreateServiceDto, ServiceQueryDto, UpdateServiceDto } from './dto/service.dto';

/**
 * Decorative marker shapes cycle through this list by position, exactly as the
 * approved design does, so adding a service never leaves a card without a mark.
 */
const MARKS = [
  { markColor: '#1F5D8C', markRadius: '50%', markRotate: '0deg' },
  { markColor: '#3D7A58', markRadius: '3px', markRotate: '0deg' },
  { markColor: '#1F5D8C', markRadius: '2px', markRotate: '45deg' },
  { markColor: '#3D7A58', markRadius: '999px 999px 999px 0', markRotate: '0deg' },
  { markColor: '#1F5D8C', markRadius: '999px', markRotate: '0deg' },
  { markColor: '#3D7A58', markRadius: '50% 50% 50% 0', markRotate: '-45deg' },
];

export type DecoratedService = Service & {
  markColor: string;
  markRadius: string;
  markRotate: string;
  detailTexts: string[];
};

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service) private readonly repo: Repository<Service>,
    @InjectRepository(ServiceDetail) private readonly detailRepo: Repository<ServiceDetail>,
  ) {}

  async findPublic(query: ServiceQueryDto = {}): Promise<DecoratedService[]> {
    const builder = this.repo
      .createQueryBuilder('service')
      .leftJoinAndSelect('service.details', 'detail')
      .where('service.isActive = :isActive', { isActive: true })
      .orderBy('service.sortOrder', 'ASC')
      .addOrderBy('service.id', 'ASC')
      .addOrderBy('detail.sortOrder', 'ASC');

    if (query.search?.trim()) {
      const term = `%${query.search.trim().toLowerCase()}%`;
      builder.andWhere(
        '(LOWER(service.name) LIKE :term OR LOWER(service.shortDescription) LIKE :term OR LOWER(service.tag) LIKE :term OR LOWER(service.body) LIKE :term)',
        { term },
      );
    }

    if (query.core === 'true') builder.andWhere('service.isCore = 1');
    if (query.core === 'false') builder.andWhere('service.isCore = 0');

    return (await builder.getMany()).map((service, index) => this.decorate(service, index));
  }

  async findAll(): Promise<DecoratedService[]> {
    const rows = await this.repo.find({
      relations: { details: true },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    return rows.map((service, index) => this.decorate(service, index));
  }

  async findOne(id: number): Promise<DecoratedService> {
    const service = await this.repo.findOne({ where: { id }, relations: { details: true } });
    if (!service) throw new NotFoundException(`No service with id ${id}.`);
    return this.decorate(service, service.sortOrder);
  }

  async findBySlug(slug: string): Promise<DecoratedService> {
    const service = await this.repo.findOne({ where: { slug }, relations: { details: true } });
    if (!service) throw new NotFoundException(`No service matching "${slug}".`);
    return this.decorate(service, service.sortOrder);
  }

  async create(dto: CreateServiceDto): Promise<DecoratedService> {
    const slug = await this.resolveSlug(dto.slug ?? dto.name);
    const { details = [], ...rest } = dto;

    const service = await this.repo.save(
      this.repo.create({
        ...rest,
        slug,
        pendingNote: dto.pendingNote ?? null,
        sortOrder: dto.sortOrder ?? (await this.repo.count()),
      }),
    );

    await this.replaceDetails(service.id, details);
    return this.findOne(service.id);
  }

  async update(id: number, dto: UpdateServiceDto): Promise<DecoratedService> {
    const service = await this.repo.findOne({ where: { id } });
    if (!service) throw new NotFoundException(`No service with id ${id}.`);

    const { details, slug, ...rest } = dto;
    if (slug && slug !== service.slug) service.slug = await this.resolveSlug(slug, id);
    Object.assign(service, rest);
    await this.repo.save(service);

    if (details) await this.replaceDetails(id, details);
    return this.findOne(id);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    const service = await this.repo.findOne({ where: { id } });
    if (!service) throw new NotFoundException(`No service with id ${id}.`);
    await this.repo.remove(service);
    return { id, deleted: true };
  }

  /** Drag-and-drop reordering from the admin table. */
  async reorder(orderedIds: number[]): Promise<DecoratedService[]> {
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      throw new BadRequestException('Send the service ids in their new order.');
    }
    await Promise.all(
      orderedIds.map((id, index) => this.repo.update({ id }, { sortOrder: index })),
    );
    return this.findAll();
  }

  private async replaceDetails(serviceId: number, details: string[]): Promise<void> {
    await this.detailRepo.delete({ serviceId });
    const cleaned = details.map((text) => text.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    await this.detailRepo.save(
      cleaned.map((text, sortOrder) => this.detailRepo.create({ text, sortOrder, serviceId })),
    );
  }

  /** Slugs must stay unique because they are the public lookup key. */
  private async resolveSlug(source: string, ignoreId?: number): Promise<string> {
    const base =
      source
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 80) || 'service';

    let candidate = base;
    let suffix = 2;

    while (true) {
      const clash = await this.repo.findOne({ where: { slug: candidate } });
      if (!clash || clash.id === ignoreId) return candidate;
      candidate = `${base}-${suffix++}`;
    }
  }

  private decorate(service: Service, index: number): DecoratedService {
    const mark = MARKS[index % MARKS.length];
    const details = [...(service.details ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      ...service,
      details,
      detailTexts: details.map((detail) => detail.text),
      ...mark,
    };
  }
}

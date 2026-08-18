import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resource } from '../../entities/resource.entity';
import { CreateResourceDto, ResourceQueryDto, UpdateResourceDto } from './dto/resource.dto';

export const ALL_CATEGORIES = 'All';

@Injectable()
export class ResourcesService {
  constructor(@InjectRepository(Resource) private readonly repo: Repository<Resource>) {}

  async findPublic(query: ResourceQueryDto = {}): Promise<Resource[]> {
    const builder = this.repo
      .createQueryBuilder('resource')
      .where('resource.isPublished = :published', { published: true })
      .orderBy('resource.sortOrder', 'ASC')
      .addOrderBy('resource.id', 'ASC');

    if (query.category && query.category !== ALL_CATEGORIES) {
      builder.andWhere('resource.category = :category', { category: query.category });
    }

    if (query.search?.trim()) {
      const term = `%${query.search.trim().toLowerCase()}%`;
      builder.andWhere(
        '(LOWER(resource.title) LIKE :term OR LOWER(resource.blurb) LIKE :term OR LOWER(resource.source) LIKE :term)',
        { term },
      );
    }

    if (query.featured === 'true') builder.andWhere('resource.isFeatured = 1');

    return builder.getMany();
  }

  findAll(): Promise<Resource[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  async categories(): Promise<string[]> {
    const rows = await this.repo.find({
      where: { isPublished: true },
      order: { sortOrder: 'ASC', id: 'ASC' },
      select: { category: true },
    });
    return [ALL_CATEGORIES, ...Array.from(new Set(rows.map((row) => row.category)))];
  }

  async findOne(id: number): Promise<Resource> {
    const resource = await this.repo.findOne({ where: { id } });
    if (!resource) throw new NotFoundException(`No resource with id ${id}.`);
    return resource;
  }

  async create(dto: CreateResourceDto): Promise<Resource> {
    return this.repo.save(
      this.repo.create({ ...dto, sortOrder: dto.sortOrder ?? (await this.repo.count()) }),
    );
  }

  async update(id: number, dto: UpdateResourceDto): Promise<Resource> {
    const resource = await this.findOne(id);
    Object.assign(resource, dto);
    return this.repo.save(resource);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    await this.repo.remove(await this.findOne(id));
    return { id, deleted: true };
  }
}

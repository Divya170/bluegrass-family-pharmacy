import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Faq } from '../../entities/faq.entity';
import { CreateFaqDto, FaqQueryDto, UpdateFaqDto } from './dto/faq.dto';

export const ALL_CATEGORIES = 'All';

@Injectable()
export class FaqsService {
  constructor(@InjectRepository(Faq) private readonly repo: Repository<Faq>) {}

  async findPublic(query: FaqQueryDto = {}): Promise<Faq[]> {
    const builder = this.repo
      .createQueryBuilder('faq')
      .where('faq.isPublished = :published', { published: true })
      .orderBy('faq.sortOrder', 'ASC')
      .addOrderBy('faq.id', 'ASC');

    if (query.category && query.category !== ALL_CATEGORIES) {
      builder.andWhere('faq.category = :category', { category: query.category });
    }

    if (query.search?.trim()) {
      const term = `%${query.search.trim().toLowerCase()}%`;
      builder.andWhere('(LOWER(faq.question) LIKE :term OR LOWER(faq.answer) LIKE :term)', { term });
    }

    return builder.getMany();
  }

  findAll(): Promise<Faq[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  /**
   * Filter chips are derived from live content rather than a fixed list, so a
   * new category appears as soon as its first question is published.
   */
  async categories(): Promise<string[]> {
    const rows = await this.repo.find({
      where: { isPublished: true },
      order: { sortOrder: 'ASC', id: 'ASC' },
      select: { category: true },
    });
    return [ALL_CATEGORIES, ...Array.from(new Set(rows.map((row) => row.category)))];
  }

  async findOne(id: number): Promise<Faq> {
    const faq = await this.repo.findOne({ where: { id } });
    if (!faq) throw new NotFoundException(`No FAQ with id ${id}.`);
    return faq;
  }

  async create(dto: CreateFaqDto): Promise<Faq> {
    return this.repo.save(
      this.repo.create({
        ...dto,
        pendingNote: dto.pendingNote ?? null,
        sortOrder: dto.sortOrder ?? (await this.repo.count()),
      }),
    );
  }

  async update(id: number, dto: UpdateFaqDto): Promise<Faq> {
    const faq = await this.findOne(id);
    Object.assign(faq, dto);
    return this.repo.save(faq);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    await this.repo.remove(await this.findOne(id));
    return { id, deleted: true };
  }
}

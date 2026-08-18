import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../../entities/article.entity';
import { ChangeArticleStatusDto, CreateArticleDto, UpdateArticleDto } from './dto/article.dto';

const STATUS_NOTES: Record<string, string> = {
  draft: 'Draft slot — needs pharmacist authoring & review',
  in_review: 'In review — awaiting pharmacist sign-off',
  published: '',
};

@Injectable()
export class ArticlesService {
  constructor(@InjectRepository(Article) private readonly repo: Repository<Article>) {}

  /**
   * The resources page shows drafts as reserved slots and published guides as
   * readable articles, so both are returned and separated by status.
   */
  findPublic(): Promise<Article[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  findPublished(): Promise<Article[]> {
    return this.repo.find({ where: { status: 'published' }, order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  findAll(): Promise<Article[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  async findOne(id: number): Promise<Article> {
    const article = await this.repo.findOne({ where: { id } });
    if (!article) throw new NotFoundException(`No article with id ${id}.`);
    return article;
  }

  async create(dto: CreateArticleDto): Promise<Article> {
    return this.repo.save(
      this.repo.create({
        ...dto,
        status: 'draft',
        statusNote: dto.statusNote ?? STATUS_NOTES.draft,
        sortOrder: dto.sortOrder ?? (await this.repo.count()),
      }),
    );
  }

  async update(id: number, dto: UpdateArticleDto): Promise<Article> {
    const article = await this.findOne(id);
    Object.assign(article, dto);
    return this.repo.save(article);
  }

  /**
   * Health content must not go live unreviewed: publishing requires a body and a
   * named pharmacist, and un-publishing clears the previous sign-off.
   */
  async changeStatus(id: number, dto: ChangeArticleStatusDto): Promise<Article> {
    const article = await this.findOne(id);

    if (dto.status === 'published') {
      if (!article.body?.trim()) {
        throw new BadRequestException('Add the article body before publishing it.');
      }
      const reviewer = (dto.reviewedBy ?? article.reviewedBy ?? '').trim();
      if (!reviewer) {
        throw new BadRequestException(
          'Name the licensed pharmacist who reviewed this article before publishing.',
        );
      }
      article.reviewedBy = reviewer;
      article.reviewedAt = new Date();
    } else {
      article.reviewedBy = null;
      article.reviewedAt = null;
    }

    article.status = dto.status;
    article.statusNote = STATUS_NOTES[dto.status];
    return this.repo.save(article);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    await this.repo.remove(await this.findOne(id));
    return { id, deleted: true };
  }
}

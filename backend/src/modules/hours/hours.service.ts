import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpeningHour } from '../../entities/opening-hour.entity';
import { CreateOpeningHourDto, UpdateOpeningHourDto } from './dto/opening-hour.dto';

@Injectable()
export class HoursService {
  constructor(
    @InjectRepository(OpeningHour) private readonly repo: Repository<OpeningHour>,
  ) {}

  findPublic(): Promise<OpeningHour[]> {
    return this.repo.find({ where: { isActive: true }, order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  findAll(): Promise<OpeningHour[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  async findOne(id: number): Promise<OpeningHour> {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`No opening-hours row with id ${id}.`);
    return row;
  }

  async create(dto: CreateOpeningHourDto): Promise<OpeningHour> {
    const sortOrder = dto.sortOrder ?? (await this.repo.count());
    return this.repo.save(this.repo.create({ ...dto, sortOrder }));
  }

  async update(id: number, dto: UpdateOpeningHourDto): Promise<OpeningHour> {
    const row = await this.findOne(id);
    Object.assign(row, dto);
    return this.repo.save(row);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    await this.repo.remove(await this.findOne(id));
    return { id, deleted: true };
  }
}

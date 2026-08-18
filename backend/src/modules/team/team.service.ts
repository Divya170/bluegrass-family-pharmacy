import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TeamMember } from '../../entities/team-member.entity';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './dto/team-member.dto';

@Injectable()
export class TeamService {
  constructor(@InjectRepository(TeamMember) private readonly repo: Repository<TeamMember>) {}

  findPublic(): Promise<TeamMember[]> {
    return this.repo.find({ where: { isPublished: true }, order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  findAll(): Promise<TeamMember[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  /** True once every published slot has a real name and role attached. */
  async allConfirmed(): Promise<boolean> {
    const unconfirmed = await this.repo.count({ where: { isPublished: true, isConfirmed: false } });
    return unconfirmed === 0;
  }

  async findOne(id: number): Promise<TeamMember> {
    const member = await this.repo.findOne({ where: { id } });
    if (!member) throw new NotFoundException(`No team member with id ${id}.`);
    return member;
  }

  async create(dto: CreateTeamMemberDto): Promise<TeamMember> {
    return this.repo.save(
      this.repo.create({ ...dto, sortOrder: dto.sortOrder ?? (await this.repo.count()) }),
    );
  }

  async update(id: number, dto: UpdateTeamMemberDto): Promise<TeamMember> {
    const member = await this.findOne(id);
    Object.assign(member, dto);
    return this.repo.save(member);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    await this.repo.remove(await this.findOne(id));
    return { id, deleted: true };
  }
}

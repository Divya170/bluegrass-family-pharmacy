import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { ContactMethod } from '../../entities/contact-method.entity';
import { CreateContactMethodDto, UpdateContactMethodDto } from './dto/contact-method.dto';

@Injectable()
export class ContactMethodsService {
  constructor(@InjectRepository(ContactMethod) private readonly repo: Repository<ContactMethod>) {}

  findPublic(): Promise<ContactMethod[]> {
    return this.repo.find({ where: { isActive: true }, order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  findAll(): Promise<ContactMethod[]> {
    return this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  /** The refill form pre-selects this option. */
  async getDefaultLabel(): Promise<string> {
    const preferred = await this.repo.findOne({ where: { isActive: true, isDefault: true } });
    if (preferred) return preferred.label;
    const first = await this.repo.findOne({ where: { isActive: true }, order: { sortOrder: 'ASC' } });
    return first?.label ?? 'Phone call';
  }

  async isValidLabel(label: string): Promise<boolean> {
    return (await this.repo.count({ where: { label, isActive: true } })) > 0;
  }

  async findOne(id: number): Promise<ContactMethod> {
    const method = await this.repo.findOne({ where: { id } });
    if (!method) throw new NotFoundException(`No contact method with id ${id}.`);
    return method;
  }

  async create(dto: CreateContactMethodDto): Promise<ContactMethod> {
    if (await this.repo.findOne({ where: { label: dto.label } })) {
      throw new ConflictException(`"${dto.label}" is already offered as a contact method.`);
    }
    const method = await this.repo.save(
      this.repo.create({ ...dto, sortOrder: dto.sortOrder ?? (await this.repo.count()) }),
    );
    if (method.isDefault) await this.clearOtherDefaults(method.id);
    return this.findOne(method.id);
  }

  async update(id: number, dto: UpdateContactMethodDto): Promise<ContactMethod> {
    const method = await this.findOne(id);
    if (dto.label && dto.label !== method.label) {
      if (await this.repo.findOne({ where: { label: dto.label } })) {
        throw new ConflictException(`"${dto.label}" is already offered as a contact method.`);
      }
    }
    Object.assign(method, dto);
    const saved = await this.repo.save(method);
    if (saved.isDefault) await this.clearOtherDefaults(saved.id);
    return this.findOne(saved.id);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    const method = await this.findOne(id);
    if ((await this.repo.count({ where: { isActive: true } })) <= 1 && method.isActive) {
      throw new ConflictException('Keep at least one way for patients to be contacted.');
    }
    await this.repo.remove(method);
    return { id, deleted: true };
  }

  /** Exactly one method may be the default at a time. */
  private async clearOtherDefaults(keepId: number): Promise<void> {
    await this.repo.update({ id: Not(keepId) }, { isDefault: false });
  }
}

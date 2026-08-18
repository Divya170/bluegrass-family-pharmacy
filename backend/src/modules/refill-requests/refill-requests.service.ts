import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paginated, paginate } from '../../common/dto/pagination.dto';
import {
  REFILL_STATUSES,
  RefillRequest,
  RefillStatus,
} from '../../entities/refill-request.entity';
import { ContactMethodsService } from '../contact-methods/contact-methods.service';
import {
  CreateRefillRequestDto,
  RefillQueryDto,
  UpdateRefillStatusDto,
} from './dto/create-refill-request.dto';

/** Statuses a request may legally move to from its current state. */
const STATUS_TRANSITIONS: Record<RefillStatus, RefillStatus[]> = {
  received: ['in_review', 'cancelled'],
  in_review: ['awaiting_prescriber', 'ready', 'cancelled'],
  awaiting_prescriber: ['ready', 'in_review', 'cancelled'],
  ready: ['completed', 'in_review', 'cancelled'],
  completed: [],
  cancelled: ['in_review'],
};

export const STATUS_LABELS: Record<RefillStatus, string> = {
  received: 'Received',
  in_review: 'In review',
  awaiting_prescriber: 'Awaiting prescriber',
  ready: 'Ready for pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/**
 * Terms that suggest a patient is about to share protected health information
 * through an unsecured channel. Matches are flagged for staff, never blocked —
 * the request still needs handling.
 */
const PHI_HINTS = [
  'diagnos', 'test result', 'lab result', 'biopsy', 'hiv', 'cancer', 'depress',
  'anxiety', 'pregnan', 'blood pressure reading', 'a1c', 'mental health',
];

export interface RefillSubmissionResult {
  reference: string;
  patientFirstName: string;
  preferredContactMethod: string;
  status: RefillStatus;
  submittedAt: Date;
  duplicateOfReference?: string;
}

@Injectable()
export class RefillRequestsService {
  constructor(
    @InjectRepository(RefillRequest) private readonly repo: Repository<RefillRequest>,
    private readonly contactMethods: ContactMethodsService,
  ) {}

  async create(dto: CreateRefillRequestDto): Promise<RefillSubmissionResult> {
    const fieldErrors = await this.validate(dto);
    if (Object.keys(fieldErrors).length > 0) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields before submitting.',
        fieldErrors,
      });
    }

    const phoneDigits = digitsOnly(dto.phone);
    const preferredContactMethod =
      dto.preferredContactMethod || (await this.contactMethods.getDefaultLabel());

    // Re-submitting the same medication within the hour is almost always an
    // accidental double-send; it is recorded but linked to the original.
    const duplicate = await this.findRecentDuplicate(phoneDigits, dto.prescription);

    const saved = await this.repo.save(
      this.repo.create({
        reference: await this.generateReference(),
        patientName: dto.patientName,
        dateOfBirth: dto.dateOfBirth ?? '',
        phone: dto.phone,
        phoneDigits,
        email: dto.email ?? '',
        prescription: dto.prescription,
        notes: dto.notes ?? '',
        preferredContactMethod,
        status: 'received',
        flaggedForPhi: containsPhiHint(`${dto.prescription} ${dto.notes ?? ''}`),
      }),
    );

    return {
      reference: saved.reference,
      patientFirstName: firstName(saved.patientName),
      preferredContactMethod: saved.preferredContactMethod,
      status: saved.status,
      submittedAt: saved.createdAt,
      ...(duplicate ? { duplicateOfReference: duplicate.reference } : {}),
    };
  }

  /**
   * Server-side mirror of the form's own rules. The browser validates for speed;
   * this is the copy that actually protects the data.
   */
  private async validate(dto: CreateRefillRequestDto): Promise<Record<string, string>> {
    const errors: Record<string, string> = {};

    if (!dto.patientName?.trim()) {
      errors.patientName = 'Enter the name on the prescription so we can find the right record.';
    }

    const phone = dto.phone?.trim() ?? '';
    if (!phone) {
      errors.phone = 'Enter a phone number — we call to confirm every request.';
    } else if (digitsOnly(phone).length < 10) {
      errors.phone = 'That number looks short. Include the area code, e.g. 502 555 0142.';
    }

    const email = dto.email?.trim() ?? '';
    if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
      errors.email = 'Check the email address — it is missing an @ or a domain.';
    }

    if (!dto.prescription?.trim()) {
      errors.prescription = 'Tell us the medication name or the Rx number from your label.';
    }

    const method = dto.preferredContactMethod?.trim();
    if (method && !(await this.contactMethods.isValidLabel(method))) {
      errors.preferredContactMethod = 'Choose one of the contact options offered.';
    }

    // Email is the only channel we can use if it is the chosen one.
    if (method?.toLowerCase() === 'email' && !email) {
      errors.email = 'Add an email address, or choose a different way for us to reach you.';
    }

    return errors;
  }

  async findAll(query: RefillQueryDto): Promise<Paginated<RefillRequest>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const builder = this.repo
      .createQueryBuilder('request')
      .orderBy('request.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.status && query.status !== 'all') {
      const statuses = query.status.split(',').map((value) => value.trim()).filter(Boolean);
      const invalid = statuses.find((value) => !REFILL_STATUSES.includes(value as RefillStatus));
      if (invalid) throw new BadRequestException(`"${invalid}" is not a request status.`);
      builder.andWhere('request.status IN (:...statuses)', { statuses });
    }

    if (query.method && query.method !== 'all') {
      builder.andWhere('request.preferredContactMethod = :method', { method: query.method });
    }

    if (query.flagged === 'true') builder.andWhere('request.flaggedForPhi = 1');

    if (query.search?.trim()) {
      const term = `%${query.search.trim().toLowerCase()}%`;
      const digits = digitsOnly(query.search);
      builder.andWhere(
        `(LOWER(request.patientName) LIKE :term
          OR LOWER(request.prescription) LIKE :term
          OR LOWER(request.reference) LIKE :term
          OR LOWER(request.email) LIKE :term
          ${digits ? 'OR request.phoneDigits LIKE :digits' : ''})`,
        { term, ...(digits ? { digits: `%${digits}%` } : {}) },
      );
    }

    const [items, total] = await builder.getManyAndCount();
    return paginate(items, total, page, limit);
  }

  async findOne(id: number): Promise<RefillRequest> {
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException(`No refill request with id ${id}.`);
    return request;
  }

  /** Patients can look their own request up with the reference we gave them. */
  async findByReference(reference: string): Promise<{
    reference: string;
    status: RefillStatus;
    statusLabel: string;
    preferredContactMethod: string;
    submittedAt: Date;
    updatedAt: Date;
  }> {
    const request = await this.repo.findOne({
      where: { reference: reference.trim().toUpperCase() },
    });
    if (!request) {
      throw new NotFoundException('We could not find a request with that reference.');
    }
    return {
      reference: request.reference,
      status: request.status,
      statusLabel: STATUS_LABELS[request.status],
      preferredContactMethod: request.preferredContactMethod,
      submittedAt: request.createdAt,
      updatedAt: request.updatedAt,
    };
  }

  async updateStatus(id: number, dto: UpdateRefillStatusDto): Promise<RefillRequest> {
    const request = await this.findOne(id);

    if (request.status === dto.status) {
      request.statusNote = dto.statusNote ?? request.statusNote;
      return this.repo.save(request);
    }

    const allowed = STATUS_TRANSITIONS[request.status];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `A ${STATUS_LABELS[request.status].toLowerCase()} request cannot move to ${STATUS_LABELS[
          dto.status
        ].toLowerCase()}.`,
      );
    }

    request.status = dto.status;
    request.statusNote = dto.statusNote ?? '';
    if (dto.status !== 'received') request.reviewedAt = request.reviewedAt ?? new Date();

    return this.repo.save(request);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    await this.repo.remove(await this.findOne(id));
    return { id, deleted: true };
  }

  /** Which statuses this request can move to next, for the admin dropdown. */
  allowedTransitions(status: RefillStatus): { value: RefillStatus; label: string }[] {
    return STATUS_TRANSITIONS[status].map((value) => ({ value, label: STATUS_LABELS[value] }));
  }

  private async findRecentDuplicate(
    phoneDigits: string,
    prescription: string,
  ): Promise<RefillRequest | null> {
    if (!phoneDigits) return null;
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recent = await this.repo.find({
      where: { phoneDigits },
      order: { createdAt: 'DESC' },
      take: 5,
    });
    return (
      recent.find(
        (row) =>
          row.createdAt >= oneHourAgo &&
          row.prescription.trim().toLowerCase() === prescription.trim().toLowerCase(),
      ) ?? null
    );
  }

  /** Short, unambiguous reference the patient can read back over the phone. */
  private async generateReference(): Promise<string> {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const code = Array.from(
        { length: 6 },
        () => alphabet[Math.floor(Math.random() * alphabet.length)],
      ).join('');
      const reference = `BFP-${code}`;
      if (!(await this.repo.findOne({ where: { reference } }))) return reference;
    }
    return `BFP-${Date.now().toString(36).toUpperCase()}`;
  }
}

function digitsOnly(value: string): string {
  return (value ?? '').replace(/[^0-9]/g, '');
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || 'there';
}

function containsPhiHint(text: string): boolean {
  const lower = text.toLowerCase();
  return PHI_HINTS.some((hint) => lower.includes(hint));
}

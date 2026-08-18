import { Transform } from 'class-transformer';
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { REFILL_STATUSES, RefillStatus } from '../../../entities/refill-request.entity';
import { PaginationDto } from '../../../common/dto/pagination.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

/**
 * Field rules mirror the approved form exactly. Messages are the patient-facing
 * strings from the design, because the client renders them verbatim.
 */
export class CreateRefillRequestDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Enter the name on the prescription so we can find the right record.' })
  @MaxLength(120, { message: 'That name is longer than we can store — shorten it a little.' })
  patientName: string;

  @IsOptional() @Transform(trim) @IsString() @MaxLength(40)
  dateOfBirth?: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Enter a phone number — we call to confirm every request.' })
  @MaxLength(40)
  phone: string;

  @IsOptional() @Transform(trim) @IsString() @MaxLength(160)
  email?: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Tell us the medication name or the Rx number from your label.' })
  @MaxLength(600)
  prescription: string;

  @IsOptional() @Transform(trim) @IsString() @MaxLength(2000, {
    message: 'Please shorten the note — we can take the rest over the phone.',
  })
  notes?: string;

  @IsOptional() @Transform(trim) @IsString() @MaxLength(60)
  preferredContactMethod?: string;
}

export class UpdateRefillStatusDto {
  @IsIn(REFILL_STATUSES as unknown as string[], {
    message: `status must be one of: ${REFILL_STATUSES.join(', ')}`,
  })
  status: RefillStatus;

  @IsOptional() @IsString() @MaxLength(600)
  statusNote?: string;
}

export class RefillQueryDto extends PaginationDto {
  @IsOptional() @IsString()
  status?: string;

  @IsOptional() @IsString()
  method?: string;

  @IsOptional() @IsString()
  flagged?: string;
}

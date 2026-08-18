import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateContactMethodDto {
  @IsString() @IsNotEmpty({ message: 'label should not be empty' }) @MaxLength(60)
  label: string;

  @IsOptional() @IsBoolean()
  isDefault?: boolean;

  @IsOptional() @IsBoolean()
  isActive?: boolean;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;
}

export class UpdateContactMethodDto extends PartialType(CreateContactMethodDto) {}

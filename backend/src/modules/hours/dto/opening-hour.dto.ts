import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateOpeningHourDto {
  @IsString() @IsNotEmpty({ message: 'days should not be empty' }) @MaxLength(60)
  days: string;

  @IsOptional() @IsString() @MaxLength(60)
  time?: string;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;

  @IsOptional() @IsBoolean()
  isActive?: boolean;
}

export class UpdateOpeningHourDto extends PartialType(CreateOpeningHourDto) {}

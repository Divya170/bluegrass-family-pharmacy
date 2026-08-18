import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min,
} from 'class-validator';

export class CreateServiceDto {
  @IsString() @IsNotEmpty({ message: 'name should not be empty' }) @MaxLength(120)
  name: string;

  @IsOptional() @IsString() @MaxLength(140)
  slug?: string;

  @IsString() @IsNotEmpty({ message: 'tag should not be empty' }) @MaxLength(60)
  tag: string;

  @IsString() @IsNotEmpty({ message: 'shortDescription should not be empty' }) @MaxLength(400)
  shortDescription: string;

  @IsString() @IsNotEmpty({ message: 'body should not be empty' })
  body: string;

  @IsString() @IsNotEmpty({ message: 'benefit should not be empty' })
  benefit: string;

  @IsOptional() @IsString() @MaxLength(200)
  photoLabel?: string;

  @IsOptional() @IsString() @MaxLength(200)
  pendingNote?: string | null;

  @IsOptional() @IsBoolean()
  isCore?: boolean;

  @IsOptional() @IsBoolean()
  isActive?: boolean;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;

  /** Bullet points inside the "Good to know" panel. */
  @IsOptional() @IsArray() @ArrayMaxSize(10) @IsString({ each: true }) @Type(() => String)
  details?: string[];
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}

export class ServiceQueryDto {
  @IsOptional() @IsString() @MaxLength(120)
  search?: string;

  @IsOptional() @IsString()
  core?: string;
}

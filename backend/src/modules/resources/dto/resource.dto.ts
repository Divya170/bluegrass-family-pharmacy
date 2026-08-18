import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, Min } from 'class-validator';

export class CreateResourceDto {
  @IsString() @IsNotEmpty({ message: 'category should not be empty' }) @MaxLength(60)
  category: string;

  @IsString() @IsNotEmpty({ message: 'title should not be empty' }) @MaxLength(160)
  title: string;

  @IsString() @IsNotEmpty({ message: 'blurb should not be empty' }) @MaxLength(400)
  blurb: string;

  @IsString() @IsNotEmpty({ message: 'source should not be empty' }) @MaxLength(120)
  source: string;

  @IsUrl({ require_protocol: true }, { message: 'href must be a full URL starting with https://' })
  href: string;

  @IsOptional() @IsBoolean()
  isFeatured?: boolean;

  @IsOptional() @IsBoolean()
  isPublished?: boolean;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;
}

export class UpdateResourceDto extends PartialType(CreateResourceDto) {}

export class ResourceQueryDto {
  @IsOptional() @IsString() @MaxLength(60)
  category?: string;

  @IsOptional() @IsString() @MaxLength(120)
  search?: string;

  @IsOptional() @IsString()
  featured?: string;
}

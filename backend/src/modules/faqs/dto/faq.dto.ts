import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateFaqDto {
  @IsString() @IsNotEmpty({ message: 'category should not be empty' }) @MaxLength(60)
  category: string;

  @IsString() @IsNotEmpty({ message: 'question should not be empty' }) @MaxLength(300)
  question: string;

  @IsString() @IsNotEmpty({ message: 'answer should not be empty' })
  answer: string;

  @IsOptional() @IsString() @MaxLength(200)
  pendingNote?: string | null;

  @IsOptional() @IsBoolean()
  isPublished?: boolean;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;
}

export class UpdateFaqDto extends PartialType(CreateFaqDto) {}

export class FaqQueryDto {
  @IsOptional() @IsString() @MaxLength(60)
  category?: string;

  @IsOptional() @IsString() @MaxLength(120)
  search?: string;
}

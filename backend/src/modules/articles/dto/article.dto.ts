import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateArticleDto {
  @IsString() @IsNotEmpty({ message: 'category should not be empty' }) @MaxLength(60)
  category: string;

  @IsString() @IsNotEmpty({ message: 'title should not be empty' }) @MaxLength(160)
  title: string;

  @IsString() @IsNotEmpty({ message: 'blurb should not be empty' }) @MaxLength(400)
  blurb: string;

  @IsOptional() @IsString()
  body?: string;

  @IsOptional() @IsString() @MaxLength(200)
  statusNote?: string;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;
}

export class UpdateArticleDto extends PartialType(CreateArticleDto) {}

export class ChangeArticleStatusDto {
  @IsIn(['draft', 'in_review', 'published'], {
    message: 'status must be draft, in_review, or published',
  })
  status: 'draft' | 'in_review' | 'published';

  /** Name of the licensed pharmacist signing off. Required to publish. */
  @IsOptional() @IsString() @MaxLength(120)
  reviewedBy?: string;
}

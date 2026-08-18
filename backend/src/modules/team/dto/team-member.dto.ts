import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateTeamMemberDto {
  @IsString() @IsNotEmpty({ message: 'name should not be empty' }) @MaxLength(120)
  name: string;

  @IsString() @IsNotEmpty({ message: 'role should not be empty' }) @MaxLength(120)
  role: string;

  @IsOptional() @IsString() @MaxLength(200)
  photoLabel?: string;

  @IsOptional() @IsBoolean()
  isConfirmed?: boolean;

  @IsOptional() @IsBoolean()
  isPublished?: boolean;

  @IsOptional() @IsInt() @Min(0)
  sortOrder?: number;
}

export class UpdateTeamMemberDto extends PartialType(CreateTeamMemberDto) {}

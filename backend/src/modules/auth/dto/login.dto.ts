import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'email should not be empty' })
  @MaxLength(160)
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'password should not be empty' })
  @MaxLength(160)
  password: string;
}

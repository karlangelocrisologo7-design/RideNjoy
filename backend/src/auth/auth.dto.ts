import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** POST /api/v1/auth/login (Lab 06 endpoint A1) */
export class LoginDto {
  /** @example "maria.santos@email.com" */
  @IsEmail({}, { message: 'email must be a valid email address.' })
  @MaxLength(100)
  email: string;

  /** @example "Commute@2026" */
  @IsString()
  @IsNotEmpty({ message: 'password is required.' })
  @MaxLength(64)
  password: string;
}

import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination';
import { Role } from '../../common/enums';

export const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/;
export const PASSWORD_MESSAGE =
  'password must be at least 8 characters with upper-case and lower-case letters, a number and a symbol.';
export const PHONE_RULE = /^\+639\d{9}$/;
export const PHONE_MESSAGE = 'phoneNumber must follow the format +639XXXXXXXXX.';

/** POST /api/v1/users - register a passenger (Lab 05 endpoint #3) */
export class RegisterUserDto {
  /** @example "Maria" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  /** @example "Santos" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  /** @example "maria.santos@email.com" */
  @IsEmail({}, { message: 'email must be a valid email address.' })
  @MaxLength(100)
  email: string;

  /** @example "Commute@2026" */
  @IsString()
  @Matches(PASSWORD_RULE, { message: PASSWORD_MESSAGE })
  password: string;

  /** @example "+639171234567" */
  @Matches(PHONE_RULE, { message: PHONE_MESSAGE })
  phoneNumber: string;
}

/** PATCH /api/v1/users/{id} - update selected fields (Lab 05 endpoint #4) */
export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName?: string;

  /** @example "+639179998888" */
  @IsOptional()
  @Matches(PHONE_RULE, { message: PHONE_MESSAGE })
  phoneNumber?: string;

  /** Admin only */
  @IsOptional()
  @IsEnum(Role, { message: 'role must be one of: Passenger, Driver, Admin.' })
  role?: Role;

  /** Admin only */
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/** GET /api/v1/users?role=&page=&limit= (Lab 05 endpoint #1) */
export class QueryUsersDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(Role, { message: 'role must be one of: Passenger, Driver, Admin.' })
  role?: Role;
}

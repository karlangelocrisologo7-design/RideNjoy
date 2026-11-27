import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional, Matches, Min } from 'class-validator';
import { DriverStatus } from '../../common/enums';
import { PaginationQueryDto } from '../../common/pagination';

const LICENSE_RULE = /^[A-Z]\d{2}-\d{2}-\d{6}$/;
const LICENSE_MESSAGE = 'licenseNumber must follow the LTO format, e.g. N03-12-345678.';
const STATUS_MESSAGE = 'driverStatus must be one of: Available, OnTrip, Offline.';

/** POST /api/v1/drivers (Lab 05 #8) */
export class CreateDriverDto {
  /** Existing user account that becomes a driver. @example 14 */
  @IsInt()
  @Min(1)
  userId: number;

  /** @example "N03-12-345678" */
  @Matches(LICENSE_RULE, { message: LICENSE_MESSAGE })
  licenseNumber: string;

  /** @example "2028-05-30" */
  @IsDateString({ strict: true }, { message: 'licenseExpiry must be a date in the format YYYY-MM-DD.' })
  licenseExpiry: string;
}

/** PATCH /api/v1/drivers/{id} (Lab 05 #9) - drivers may only change driverStatus */
export class UpdateDriverDto {
  /** @example "OnTrip" */
  @IsOptional()
  @IsEnum(DriverStatus, { message: STATUS_MESSAGE })
  driverStatus?: DriverStatus;

  /** Admin only */
  @IsOptional()
  @Matches(LICENSE_RULE, { message: LICENSE_MESSAGE })
  licenseNumber?: string;

  /** Admin only */
  @IsOptional()
  @IsDateString({ strict: true }, { message: 'licenseExpiry must be a date in the format YYYY-MM-DD.' })
  licenseExpiry?: string;
}

/** GET /api/v1/drivers?status=&page= (Lab 05 #6) */
export class QueryDriversDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => String)
  @IsEnum(DriverStatus, { message: 'status must be one of: Available, OnTrip, Offline.' })
  status?: DriverStatus;
}

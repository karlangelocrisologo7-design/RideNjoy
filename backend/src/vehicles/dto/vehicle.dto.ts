import { Type } from 'class-transformer';
import { IsDefined, IsEnum, IsInt, IsNumber, IsOptional, Matches, Max, Min, ValidateIf } from 'class-validator';
import { VehicleStatus, VehicleType } from '../../common/enums';
import { PaginationQueryDto } from '../../common/pagination';

const PLATE_RULE = /^[A-Z0-9][A-Z0-9 ]{1,8}[A-Z0-9]$/;
const PLATE_MESSAGE = 'plateNumber must be 3-10 upper-case letters, numbers or spaces, e.g. NBC 1234.';
const TYPE_MESSAGE = 'vehicleType must be one of: Jeepney, Bus, UV Express, Tricycle.';
const STATUS_MESSAGE = 'vehicleStatus must be one of: Active, Maintenance, Inactive.';
const CAPACITY = { message: 'capacity must be between 1 and 80.' };

/** POST /api/v1/vehicles (Lab 05 #12) */
export class CreateVehicleDto {
  /** @example "NBC 1234" */
  @Matches(PLATE_RULE, { message: PLATE_MESSAGE })
  plateNumber: string;

  /** @example "Jeepney" */
  @IsEnum(VehicleType, { message: TYPE_MESSAGE })
  vehicleType: VehicleType;

  /** @example 22 */
  @IsInt(CAPACITY)
  @Min(1, CAPACITY)
  @Max(80, CAPACITY)
  capacity: number;

  /** Driver to assign (optional). @example 5 */
  @IsOptional()
  @IsInt()
  @Min(1)
  driverId?: number | null;

  /** Route the vehicle serves (optional). @example 1 */
  @IsOptional()
  @IsInt()
  @Min(1)
  routeId?: number | null;
}

/** PUT /api/v1/vehicles/{id} (Lab 05 #13) - every editable field is required; use null to clear driverId/routeId */
export class ReplaceVehicleDto {
  @Matches(PLATE_RULE, { message: PLATE_MESSAGE })
  plateNumber: string;

  @IsEnum(VehicleType, { message: TYPE_MESSAGE })
  vehicleType: VehicleType;

  @IsInt(CAPACITY)
  @Min(1, CAPACITY)
  @Max(80, CAPACITY)
  capacity: number;

  @IsEnum(VehicleStatus, { message: STATUS_MESSAGE })
  vehicleStatus: VehicleStatus;

  /** @example 5 */
  @IsDefined({ message: 'driverId is required (use null for no driver).' })
  @ValidateIf((o: ReplaceVehicleDto) => o.driverId !== null)
  @IsInt()
  @Min(1)
  driverId: number | null;

  /** @example 2 */
  @IsDefined({ message: 'routeId is required (use null for no route).' })
  @ValidateIf((o: ReplaceVehicleDto) => o.routeId !== null)
  @IsInt()
  @Min(1)
  routeId: number | null;
}

/** GET /api/v1/vehicles?routeId=&vehicleType=&status= (Lab 05 #10) */
export class QueryVehiclesDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'routeId must be a number.' })
  routeId?: number;

  @IsOptional()
  @IsEnum(VehicleType, { message: TYPE_MESSAGE })
  vehicleType?: VehicleType;

  @IsOptional()
  @IsEnum(VehicleStatus, { message: 'status must be one of: Active, Maintenance, Inactive.' })
  status?: VehicleStatus;
}

/** POST /api/v1/vehicles/{id}/locations (Lab 05 #15) */
export class CreateLocationDto {
  /** @example 14.3312 */
  @IsNumber({ maxDecimalPlaces: 6 }, { message: 'latitude must be a number with at most 6 decimals.' })
  @Min(-90, { message: 'latitude must be between -90 and 90.' })
  @Max(90, { message: 'latitude must be between -90 and 90.' })
  latitude: number;

  /** @example 120.9401 */
  @IsNumber({ maxDecimalPlaces: 6 }, { message: 'longitude must be a number with at most 6 decimals.' })
  @Min(-180, { message: 'longitude must be between -180 and 180.' })
  @Max(180, { message: 'longitude must be between -180 and 180.' })
  longitude: number;

  /** @example 32.5 */
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'speedKph must be a number with at most 2 decimals.' })
  @Min(0, { message: 'speedKph must be 0 or greater.' })
  @Max(200, { message: 'speedKph must not be greater than 200.' })
  speedKph: number;
}

/** GET /api/v1/vehicles/{id}/locations?limit= (Lab 05 #16) - latest position by default */
export class QueryLocationsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be a number.' })
  @Min(1, { message: 'limit must be at least 1.' })
  @Max(100, { message: 'limit must not be greater than 100.' })
  limit: number = 1;
}

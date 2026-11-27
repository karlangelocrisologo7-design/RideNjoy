import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination';

/** POST /api/v1/routes (Lab 05 #19) */
export class CreateRouteDto {
  /** @example "Dasmariñas - Alabang" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  routeName: string;

  /** @example "Pala-pala Terminal, Dasmariñas" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  origin: string;

  /** @example "Alabang Town Center" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  destination: string;

  /** DECIMAL(5,2), must be greater than 0. @example 18.5 */
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'distanceKm must be a number with at most 2 decimals.' })
  @Min(0.01, { message: 'distanceKm must be greater than 0.' })
  @Max(999.99, { message: 'distanceKm must not be greater than 999.99.' })
  distanceKm: number;

  /** DECIMAL(7,2), 0 or greater. @example 45 */
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'baseFare must be a number with at most 2 decimals.' })
  @Min(0, { message: 'baseFare must be 0 or greater.' })
  @Max(99999.99, { message: 'baseFare must not be greater than 99999.99.' })
  baseFare: number;
}

/** PATCH /api/v1/routes/{id} (Lab 05 #20) - any subset of fields */
export class UpdateRouteDto extends PartialType(CreateRouteDto) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/** GET /api/v1/routes?origin=&destination=&page= (Lab 05 #17) */
export class QueryRoutesDto extends PaginationQueryDto {
  /** Text to match in the origin. @example "Dasmariñas" */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  origin?: string;

  /** Text to match in the destination. @example "Alabang" */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  destination?: string;
}

/** POST /api/v1/routes/{id}/stops (Lab 05 #25) */
export class AddRouteStopDto {
  /** @example 8 */
  @IsInt()
  @Min(1)
  stopId: number;

  /** Position along the route, 1 = first. @example 2 */
  @IsInt({ message: 'stopOrder must be a whole number.' })
  @Min(1, { message: 'stopOrder must be greater than 0.' })
  @Max(999, { message: 'stopOrder must not be greater than 999.' })
  stopOrder: number;
}

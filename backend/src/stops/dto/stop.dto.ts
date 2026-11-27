import { IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination';

/** POST /api/v1/stops (Lab 05 #23) */
export class CreateStopDto {
  /** @example "Pala-pala Terminal" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  stopName: string;

  /** @example 14.3294 */
  @IsNumber({ maxDecimalPlaces: 6 }, { message: 'latitude must be a number with at most 6 decimals.' })
  @Min(-90, { message: 'latitude must be between -90 and 90.' })
  @Max(90, { message: 'latitude must be between -90 and 90.' })
  latitude: number;

  /** @example 120.9367 */
  @IsNumber({ maxDecimalPlaces: 6 }, { message: 'longitude must be a number with at most 6 decimals.' })
  @Min(-180, { message: 'longitude must be between -180 and 180.' })
  @Max(180, { message: 'longitude must be between -180 and 180.' })
  longitude: number;

  /** @example "Beside the public market" */
  @IsOptional()
  @IsString()
  @MaxLength(150)
  landmark?: string;
}

/** GET /api/v1/stops?name=&page= (Lab 05 #22) */
export class QueryStopsDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}

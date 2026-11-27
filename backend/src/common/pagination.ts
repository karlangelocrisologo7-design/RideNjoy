import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  /** Page number, starts at 1 */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page must be a positive number.' })
  @Min(1, { message: 'page must be a positive number.' })
  page: number = 1;

  /** Items per page (max 100) */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be a number.' })
  @Min(1, { message: 'limit must be at least 1.' })
  @Max(100, { message: 'limit must not be greater than 100.' })
  limit: number = 10;
}

/** Collection response format from Lab 05: { data: [...], meta: { page, limit, total } } */
export const paginate = <T>(data: T[], total: number, page: number, limit: number) => ({
  data,
  meta: { page, limit, total },
});

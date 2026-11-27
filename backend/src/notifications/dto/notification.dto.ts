import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { NotificationType } from '../../common/enums';
import { PaginationQueryDto } from '../../common/pagination';

/** POST /api/v1/notifications (Lab 05 #27) */
export class CreateNotificationDto {
  /** @example 21 */
  @IsInt()
  @Min(1)
  userId: number;

  /** @example "Jeepney arriving" */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  /** @example "NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal." */
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  message: string;

  /** @example "Arrival" */
  @IsEnum(NotificationType, { message: 'notificationType must be one of: Arrival, Delay, RouteUpdate, System.' })
  notificationType: NotificationType;
}

/** PATCH /api/v1/notifications/{id} (Lab 05 #28) */
export class UpdateNotificationDto {
  /** @example true */
  @IsBoolean({ message: 'isRead must be true or false.' })
  isRead: boolean;
}

/** GET /api/v1/users/{id}/notifications?isRead= (Lab 05 #26) */
export class QueryNotificationsDto extends PaginationQueryDto {
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean({ message: 'isRead must be true or false.' })
  isRead?: boolean;
}

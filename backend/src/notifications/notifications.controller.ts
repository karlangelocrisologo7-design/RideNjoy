import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type AuthUser, CurrentUser, Roles } from '../common/decorators';
import { Role } from '../common/enums';
import { CreateNotificationDto, QueryNotificationsDto, UpdateNotificationDto } from './dto/notification.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /** #27 Send a notification to a user (also sent by SMS) - Admin only */
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateNotificationDto) {
    return this.notificationsService.create(dto);
  }

  /** #28 Mark a notification as read - Owner */
  @Patch(':id')
  @Roles(Role.PASSENGER, Role.DRIVER)
  markRead(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateNotificationDto, @CurrentUser() me: AuthUser) {
    return this.notificationsService.markRead(id, dto, me);
  }
}

/** Nested resource (Lab 05): the notifications of one user. */
@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('users')
export class UserNotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /** #26 Retrieve the notifications of one user - Owner or Admin */
  @Get(':id/notifications')
  findForUser(@Param('id', ParseIntPipe) id: number, @Query() query: QueryNotificationsDto, @CurrentUser() me: AuthUser) {
    return this.notificationsService.findForUser(id, query, me);
  }
}

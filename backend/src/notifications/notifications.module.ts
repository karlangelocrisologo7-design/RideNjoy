import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Notification } from './notification.entity';
import { NotificationsController, UserNotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { SmsGatewayService } from './sms-gateway.service';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, User])],
  controllers: [NotificationsController, UserNotificationsController],
  providers: [NotificationsService, SmsGatewayService],
})
export class NotificationsModule {}

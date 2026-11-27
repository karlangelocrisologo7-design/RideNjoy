import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { AuthUser, isAdmin } from '../common/decorators';
import { paginate } from '../common/pagination';
import { User } from '../users/user.entity';
import { CreateNotificationDto, QueryNotificationsDto, UpdateNotificationDto } from './dto/notification.dto';
import { Notification } from './notification.entity';
import { SmsGatewayService } from './sms-gateway.service';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly sms: SmsGatewayService,
  ) {}

  /** Notifications of one user - Owner or Admin. */
  async findForUser(userId: number, query: QueryNotificationsDto, me: AuthUser) {
    if (!isAdmin(me) && me.userId !== userId) {
      throw new ForbiddenException({ message: 'You are not allowed to view these notifications.', errors: [`User ${me.userId} cannot view notifications of user ${userId}.`] });
    }
    await this.findUser(userId);
    const { page, limit, isRead } = query;
    const where: FindOptionsWhere<Notification> = { userId };
    if (isRead !== undefined) where.isRead = isRead;
    const [rows, total] = await this.notifications.findAndCount({
      where,
      order: { sentAt: 'DESC', notificationId: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return paginate(rows, total, page, limit);
  }

  /** Admin sends a notification: saved in the database AND sent by SMS to the user's phone. */
  async create(dto: CreateNotificationDto): Promise<Notification> {
    const user = await this.findUser(dto.userId);
    const saved = await this.notifications.save(this.notifications.create(dto));
    await this.sms.send(user.phoneNumber, `RideNJoy - ${dto.title}: ${dto.message}`);
    return this.notifications.findOneOrFail({ where: { notificationId: saved.notificationId } });
  }

  /** Mark as read - only the owner of the notification. */
  async markRead(id: number, dto: UpdateNotificationDto, me: AuthUser): Promise<Notification> {
    const notification = await this.notifications.findOne({ where: { notificationId: id } });
    if (!notification) throw new NotFoundException({ message: 'Notification not found.', errors: [`No notification exists with ID ${id}.`] });
    if (notification.userId !== me.userId) {
      throw new ForbiddenException({ message: 'You are not allowed to update this notification.', errors: [`Notification ${id} belongs to another user.`] });
    }
    await this.notifications.update(id, { isRead: dto.isRead });
    return this.notifications.findOneOrFail({ where: { notificationId: id } });
  }

  private async findUser(userId: number): Promise<User> {
    const user = await this.users.findOne({ where: { userId } });
    if (!user) throw new NotFoundException({ message: 'User not found.', errors: [`No user exists with ID ${userId}.`] });
    return user;
  }
}

import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { NotificationType } from '../common/enums';
import { User } from '../users/user.entity';

/** Table 8: Notification - arrival, delay and system messages sent to users. */
@Entity('notification') // table Notification in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
export class Notification {
  @PrimaryGeneratedColumn({ name: 'NotificationID', type: 'int' })
  notificationId: number;

  /** FK -> User.UserID */
  @Column({ name: 'UserID', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (u) => u.notifications, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'UserID' })
  user?: Relation<User>;

  @Column({ name: 'Title', type: 'varchar', length: 100 })
  title: string;

  @Column({ name: 'Message', type: 'varchar', length: 255 })
  message: string;

  @Column({ name: 'NotificationType', type: 'enum', enum: NotificationType })
  notificationType: NotificationType;

  @Column({ name: 'IsRead', type: 'boolean', default: false })
  isRead: boolean;

  @CreateDateColumn({ name: 'SentAt', type: 'datetime' })
  sentAt: Date;
}

import { Column, CreateDateColumn, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Role } from '../common/enums';
import type { Driver } from '../drivers/driver.entity';
import type { Notification } from '../notifications/notification.entity';

/** Table 1: User - every person who uses RideNJoy (Lab 04 Data Dictionary). */
@Entity('user') // table User in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
export class User {
  @PrimaryGeneratedColumn({ name: 'UserID', type: 'int' })
  userId: number;

  @Column({ name: 'FirstName', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true })
  email: string;

  /** bcrypt hash; never selected by default and never returned by the API */
  @Column({ name: 'PasswordHash', type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ name: 'PhoneNumber', type: 'varchar', length: 13, unique: true })
  phoneNumber: string;

  @Column({ name: 'Role', type: 'enum', enum: Role, default: Role.PASSENGER })
  role: Role;

  @Column({ name: 'IsActive', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'CreatedAt', type: 'datetime' })
  createdAt: Date;

  /** User 1 : 1 Driver */
  @OneToOne('Driver', (d: Driver) => d.user)
  driver?: Relation<Driver>;

  /** User 1 : M Notification */
  @OneToMany('Notification', (n: Notification) => n.user)
  notifications?: Relation<Notification>[];
}

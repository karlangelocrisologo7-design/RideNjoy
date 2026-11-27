import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { DriverStatus } from '../common/enums';
import { User } from '../users/user.entity';
import type { Vehicle } from '../vehicles/vehicle.entity';

/** Table 2: Driver - driver details of users whose role is Driver. */
@Entity('driver') // table Driver in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
export class Driver {
  @PrimaryGeneratedColumn({ name: 'DriverID', type: 'int' })
  driverId: number;

  /** FK -> User.UserID, NOT NULL, UNIQUE (one account per driver) */
  @Column({ name: 'UserID', type: 'int', unique: true })
  userId: number;

  @OneToOne(() => User, (u) => u.driver, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'UserID' })
  user?: Relation<User>;

  @Column({ name: 'LicenseNumber', type: 'varchar', length: 20, unique: true })
  licenseNumber: string;

  /** DATE, returned as "YYYY-MM-DD" */
  @Column({ name: 'LicenseExpiry', type: 'date' })
  licenseExpiry: string;

  @Column({ name: 'DriverStatus', type: 'enum', enum: DriverStatus, default: DriverStatus.OFFLINE })
  driverStatus: DriverStatus;

  /** Driver 1 : 1 Vehicle */
  @OneToOne('Vehicle', (v: Vehicle) => v.driver)
  vehicle?: Relation<Vehicle>;
}

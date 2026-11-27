import { Check, Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { VehicleStatus, VehicleType } from '../common/enums';
import { Driver } from '../drivers/driver.entity';
import { Route } from '../routes/route.entity';
import type { VehicleLocation } from './vehicle-location.entity';

/** Table 4: Vehicle - public utility vehicles tracked by the system. */
@Entity('vehicle') // table Vehicle in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
@Check('CHK_Vehicle_Capacity', '`Capacity` BETWEEN 1 AND 80')
export class Vehicle {
  @PrimaryGeneratedColumn({ name: 'VehicleID', type: 'int' })
  vehicleId: number;

  @Column({ name: 'PlateNumber', type: 'varchar', length: 10, unique: true })
  plateNumber: string;

  @Column({ name: 'VehicleType', type: 'enum', enum: VehicleType })
  vehicleType: VehicleType;

  @Column({ name: 'Capacity', type: 'int' })
  capacity: number;

  @Column({ name: 'VehicleStatus', type: 'enum', enum: VehicleStatus, default: VehicleStatus.ACTIVE })
  vehicleStatus: VehicleStatus;

  /** FK -> Driver.DriverID, NULL, UNIQUE (Driver 1:1 Vehicle) */
  @Column({ name: 'DriverID', type: 'int', nullable: true, unique: true })
  driverId: number | null;

  @OneToOne(() => Driver, (d) => d.vehicle, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'DriverID' })
  driver?: Relation<Driver> | null;

  /** FK -> Route.RouteID, NULL (Route 1:M Vehicle) */
  @Column({ name: 'RouteID', type: 'int', nullable: true })
  routeId: number | null;

  @ManyToOne(() => Route, (r) => r.vehicles, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'RouteID' })
  route?: Relation<Route> | null;

  /** Vehicle 1 : M VehicleLocation */
  @OneToMany('VehicleLocation', (l: VehicleLocation) => l.vehicle)
  locations?: Relation<VehicleLocation>[];
}

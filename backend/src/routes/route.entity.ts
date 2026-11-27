import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { numeric } from '../common/transformers';
import type { Vehicle } from '../vehicles/vehicle.entity';
import type { RouteStop } from './route-stop.entity';

/** Table 3: Route - transportation routes that passengers can search. */
@Entity('route') // table Route in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
@Check('CHK_Route_DistanceKm', '`DistanceKm` > 0')
@Check('CHK_Route_BaseFare', '`BaseFare` >= 0')
export class Route {
  @PrimaryGeneratedColumn({ name: 'RouteID', type: 'int' })
  routeId: number;

  @Column({ name: 'RouteName', type: 'varchar', length: 100, unique: true })
  routeName: string;

  @Column({ name: 'Origin', type: 'varchar', length: 100 })
  origin: string;

  @Column({ name: 'Destination', type: 'varchar', length: 100 })
  destination: string;

  @Column({ name: 'DistanceKm', type: 'decimal', precision: 5, scale: 2, transformer: numeric })
  distanceKm: number;

  @Column({ name: 'BaseFare', type: 'decimal', precision: 7, scale: 2, transformer: numeric })
  baseFare: number;

  @Column({ name: 'IsActive', type: 'boolean', default: true })
  isActive: boolean;

  /** Route 1 : M Vehicle */
  @OneToMany('Vehicle', (v: Vehicle) => v.route)
  vehicles?: Relation<Vehicle>[];

  /** Route M : N Stop, through RouteStop */
  @OneToMany('RouteStop', (rs: RouteStop) => rs.route)
  routeStops?: Relation<RouteStop>[];
}

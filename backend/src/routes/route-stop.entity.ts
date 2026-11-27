import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, type Relation } from 'typeorm';
import { Stop } from '../stops/stop.entity';
import { Route } from './route.entity';

/** Table 6: RouteStop - links routes and stops (M:N) and stores the stop order. */
@Entity('routestop') // table RouteStop in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
@Unique('UQ_RouteStop_RouteID_StopOrder', ['routeId', 'stopOrder'])
@Check('CHK_RouteStop_StopOrder', '`StopOrder` > 0')
export class RouteStop {
  @PrimaryGeneratedColumn({ name: 'RouteStopID', type: 'int' })
  routeStopId: number;

  /** FK -> Route.RouteID */
  @Column({ name: 'RouteID', type: 'int' })
  routeId: number;

  @ManyToOne(() => Route, (r) => r.routeStops, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'RouteID' })
  route?: Relation<Route>;

  /** FK -> Stop.StopID */
  @Column({ name: 'StopID', type: 'int' })
  stopId: number;

  @ManyToOne(() => Stop, (s) => s.routeStops, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'StopID' })
  stop?: Relation<Stop>;

  @Column({ name: 'StopOrder', type: 'int' })
  stopOrder: number;
}

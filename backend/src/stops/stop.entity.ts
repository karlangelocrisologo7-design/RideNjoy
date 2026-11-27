import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { numeric } from '../common/transformers';
import type { RouteStop } from '../routes/route-stop.entity';

/** Table 5: Stop - pick-up and drop-off points with map coordinates. */
@Entity('stop') // table Stop in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
@Check('CHK_Stop_Latitude', '`Latitude` BETWEEN -90 AND 90')
@Check('CHK_Stop_Longitude', '`Longitude` BETWEEN -180 AND 180')
export class Stop {
  @PrimaryGeneratedColumn({ name: 'StopID', type: 'int' })
  stopId: number;

  @Column({ name: 'StopName', type: 'varchar', length: 100 })
  stopName: string;

  @Column({ name: 'Latitude', type: 'decimal', precision: 9, scale: 6, transformer: numeric })
  latitude: number;

  @Column({ name: 'Longitude', type: 'decimal', precision: 9, scale: 6, transformer: numeric })
  longitude: number;

  @Column({ name: 'Landmark', type: 'varchar', length: 150, nullable: true })
  landmark: string | null;

  @OneToMany('RouteStop', (rs: RouteStop) => rs.stop)
  routeStops?: Relation<RouteStop>[];
}

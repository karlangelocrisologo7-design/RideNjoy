import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, type Relation } from 'typeorm';
import { numeric } from '../common/transformers';
import { Vehicle } from './vehicle.entity';

/** Table 7: VehicleLocation - GPS positions sent by each vehicle's GPS device. */
@Entity('vehiclelocation') // table VehicleLocation in the Lab 04 Data Dictionary (MySQL on Windows stores table names in lowercase)
@Index('IDX_VehicleLocation_Vehicle_Time', ['vehicleId', 'recordedAt'])
@Check('CHK_VehicleLocation_Latitude', '`Latitude` BETWEEN -90 AND 90')
@Check('CHK_VehicleLocation_Longitude', '`Longitude` BETWEEN -180 AND 180')
@Check('CHK_VehicleLocation_SpeedKph', '`SpeedKph` >= 0')
export class VehicleLocation {
  @Column({ name: 'LocationID', type: 'bigint', primary: true, generated: 'increment', transformer: numeric })
  locationId: number;

  /** FK -> Vehicle.VehicleID */
  @Column({ name: 'VehicleID', type: 'int' })
  vehicleId: number;

  @ManyToOne(() => Vehicle, (v) => v.locations, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'VehicleID' })
  vehicle?: Relation<Vehicle>;

  @Column({ name: 'Latitude', type: 'decimal', precision: 9, scale: 6, transformer: numeric })
  latitude: number;

  @Column({ name: 'Longitude', type: 'decimal', precision: 9, scale: 6, transformer: numeric })
  longitude: number;

  @Column({ name: 'SpeedKph', type: 'decimal', precision: 5, scale: 2, transformer: numeric })
  speedKph: number;

  @CreateDateColumn({ name: 'RecordedAt', type: 'datetime' })
  recordedAt: Date;
}

import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { AuthUser } from '../common/decorators';
import { paginate } from '../common/pagination';
import { Driver } from '../drivers/driver.entity';
import { DriversService } from '../drivers/drivers.service';
import { Route } from '../routes/route.entity';
import { CreateLocationDto, CreateVehicleDto, QueryLocationsDto, QueryVehiclesDto, ReplaceVehicleDto } from './dto/vehicle.dto';
import { VehicleLocation } from './vehicle-location.entity';
import { Vehicle } from './vehicle.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle) private readonly vehicles: Repository<Vehicle>,
    @InjectRepository(VehicleLocation) private readonly locations: Repository<VehicleLocation>,
    @InjectRepository(Route) private readonly routes: Repository<Route>,
    @InjectRepository(Driver) private readonly drivers: Repository<Driver>,
    private readonly driversService: DriversService,
  ) {}

  async findAll(query: QueryVehiclesDto) {
    const { page, limit, routeId, vehicleType, status } = query;
    const where: FindOptionsWhere<Vehicle> = {};
    if (routeId) where.routeId = routeId;
    if (vehicleType) where.vehicleType = vehicleType;
    if (status) where.vehicleStatus = status;
    const [rows, total] = await this.vehicles.findAndCount({ where, order: { vehicleId: 'ASC' }, skip: (page - 1) * limit, take: limit });
    return paginate(rows, total, page, limit);
  }

  async findOne(id: number): Promise<Vehicle> {
    const vehicle = await this.vehicles.findOne({ where: { vehicleId: id } });
    if (!vehicle) throw new NotFoundException({ message: 'Vehicle not found.', errors: [`No vehicle exists with ID ${id}.`] });
    return vehicle;
  }

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    await this.validateReferences(dto.plateNumber, dto.driverId ?? null, dto.routeId ?? null);
    const saved = await this.vehicles.save(this.vehicles.create({ ...dto, driverId: dto.driverId ?? null, routeId: dto.routeId ?? null }));
    return this.findOne(saved.vehicleId);
  }

  /** PUT replaces every editable field (fields left out are not allowed; use null to clear). */
  async replace(id: number, dto: ReplaceVehicleDto): Promise<Vehicle> {
    await this.findOne(id);
    await this.validateReferences(dto.plateNumber, dto.driverId, dto.routeId, id);
    await this.vehicles.update(id, dto);
    return this.findOne(id);
  }

  /** A vehicle with an assigned driver cannot be removed (unassign the driver first). */
  async remove(id: number): Promise<void> {
    const vehicle = await this.findOne(id);
    if (vehicle.driverId !== null) {
      throw new ConflictException({ message: 'Vehicle cannot be removed.', errors: [`Vehicle ${id} still has a driver assigned. Unassign the driver first.`] });
    }
    await this.vehicles.delete(id); // its GPS history is removed with it (ON DELETE CASCADE)
  }

  /**
   * Only the driver ASSIGNED to this vehicle may send its position.
   * This blocks GPS location spoofing (Lab 06 threat analysis).
   */
  async addLocation(vehicleId: number, dto: CreateLocationDto, me: AuthUser): Promise<VehicleLocation> {
    const vehicle = await this.findOne(vehicleId);
    const driver = await this.driversService.findByUserId(me.userId);
    if (!driver || vehicle.driverId !== driver.driverId) {
      throw new ForbiddenException({
        message: 'You are not assigned to this vehicle.',
        errors: [`Driver ${driver?.driverId ?? '(none)'} cannot send locations for vehicle ${vehicleId}.`],
      });
    }
    const saved = await this.locations.save(this.locations.create({ vehicleId, ...dto }));
    return this.locations.findOneOrFail({ where: { locationId: saved.locationId } });
  }

  /** Latest GPS positions of a vehicle (newest first) - live tracking. */
  async findLocations(vehicleId: number, query: QueryLocationsDto) {
    await this.findOne(vehicleId);
    const [rows, total] = await this.locations.findAndCount({
      where: { vehicleId },
      order: { recordedAt: 'DESC', locationId: 'DESC' },
      take: query.limit,
    });
    return paginate(rows, total, 1, query.limit);
  }

  private async validateReferences(plateNumber: string, driverId: number | null, routeId: number | null, selfId?: number) {
    const notSelf = selfId ? { vehicleId: Not(selfId) } : {};
    if (await this.vehicles.exists({ where: { plateNumber, ...notSelf } })) {
      throw new ConflictException({ message: 'Plate number is already registered.', errors: [`A vehicle with plate number ${plateNumber} already exists.`] });
    }
    if (driverId !== null) {
      if (!(await this.drivers.exists({ where: { driverId } }))) {
        throw new NotFoundException({ message: 'Driver not found.', errors: [`No driver exists with ID ${driverId}.`] });
      }
      if (await this.vehicles.exists({ where: { driverId, ...notSelf } })) {
        throw new ConflictException({ message: 'Driver is already assigned.', errors: [`Driver ${driverId} is already assigned to another vehicle.`] });
      }
    }
    if (routeId !== null && !(await this.routes.exists({ where: { routeId } }))) {
      throw new NotFoundException({ message: 'Route not found.', errors: [`No route exists with ID ${routeId}.`] });
    }
  }
}

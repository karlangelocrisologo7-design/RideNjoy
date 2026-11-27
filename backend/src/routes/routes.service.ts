import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Not, Repository } from 'typeorm';
import { paginate } from '../common/pagination';
import { Stop } from '../stops/stop.entity';
import { Vehicle } from '../vehicles/vehicle.entity';
import { AddRouteStopDto, CreateRouteDto, QueryRoutesDto, UpdateRouteDto } from './dto/route.dto';
import { RouteStop } from './route-stop.entity';
import { Route } from './route.entity';

@Injectable()
export class RoutesService {
  constructor(
    @InjectRepository(Route) private readonly routes: Repository<Route>,
    @InjectRepository(RouteStop) private readonly routeStops: Repository<RouteStop>,
    @InjectRepository(Stop) private readonly stops: Repository<Stop>,
    @InjectRepository(Vehicle) private readonly vehicles: Repository<Vehicle>,
  ) {}

  /** Route search for passengers: partial match on origin and/or destination. */
  async findAll(query: QueryRoutesDto) {
    const { page, limit, origin, destination } = query;
    const where: Record<string, unknown> = {};
    if (origin) where.origin = Like(`%${origin}%`);
    if (destination) where.destination = Like(`%${destination}%`);
    const [rows, total] = await this.routes.findAndCount({ where, order: { routeId: 'ASC' }, skip: (page - 1) * limit, take: limit });
    return paginate(rows, total, page, limit);
  }

  async findOne(id: number): Promise<Route> {
    const route = await this.routes.findOne({ where: { routeId: id } });
    if (!route) throw new NotFoundException({ message: 'Route not found.', errors: [`No route exists with ID ${id}.`] });
    return route;
  }

  async create(dto: CreateRouteDto): Promise<Route> {
    await this.assertUniqueName(dto.routeName);
    const saved = await this.routes.save(this.routes.create(dto));
    return this.findOne(saved.routeId);
  }

  async update(id: number, dto: UpdateRouteDto): Promise<Route> {
    await this.findOne(id);
    if (dto.routeName) await this.assertUniqueName(dto.routeName, id);
    await this.routes.update(id, dto);
    return this.findOne(id);
  }

  /** A route that still has vehicles assigned cannot be deleted. Its RouteStop rows are removed with it. */
  async remove(id: number): Promise<void> {
    await this.findOne(id);
    const assigned = await this.vehicles.count({ where: { routeId: id } });
    if (assigned > 0) {
      throw new ConflictException({ message: 'Route cannot be deleted.', errors: [`${assigned} vehicle(s) are still assigned to route ${id}.`] });
    }
    await this.routes.delete(id);
  }

  /** GET /routes/{id}/stops - ordered stops of a route (RouteStop joined with Stop). */
  async findStops(routeId: number) {
    await this.findOne(routeId);
    const rows = await this.routeStops.find({ where: { routeId }, relations: { stop: true }, order: { stopOrder: 'ASC' } });
    return {
      routeId,
      stops: rows.map((rs) => ({ stopOrder: rs.stopOrder, ...rs.stop! })),
    };
  }

  /** POST /routes/{id}/stops - add a stop at a position (StopOrder must be unique per route). */
  async addStop(routeId: number, dto: AddRouteStopDto): Promise<RouteStop> {
    await this.findOne(routeId);
    if (!(await this.stops.exists({ where: { stopId: dto.stopId } }))) {
      throw new NotFoundException({ message: 'Stop not found.', errors: [`No stop exists with ID ${dto.stopId}.`] });
    }
    if (await this.routeStops.exists({ where: { routeId, stopOrder: dto.stopOrder } })) {
      throw new ConflictException({ message: 'Stop order already used.', errors: [`Route ${routeId} already has a stop at position ${dto.stopOrder}.`] });
    }
    if (await this.routeStops.exists({ where: { routeId, stopId: dto.stopId } })) {
      throw new ConflictException({ message: 'Stop is already on this route.', errors: [`Stop ${dto.stopId} is already part of route ${routeId}.`] });
    }
    const saved = await this.routeStops.save(this.routeStops.create({ routeId, ...dto }));
    return this.routeStops.findOneOrFail({ where: { routeStopId: saved.routeStopId } });
  }

  private async assertUniqueName(routeName: string, selfId?: number) {
    const where = selfId ? { routeName, routeId: Not(selfId) } : { routeName };
    if (await this.routes.exists({ where })) {
      throw new ConflictException({ message: 'Route name already exists.', errors: [`A route named "${routeName}" already exists.`] });
    }
  }
}

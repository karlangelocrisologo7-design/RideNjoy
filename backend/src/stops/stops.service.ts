import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { paginate } from '../common/pagination';
import { CreateStopDto, QueryStopsDto } from './dto/stop.dto';
import { Stop } from './stop.entity';

@Injectable()
export class StopsService {
  constructor(@InjectRepository(Stop) private readonly stops: Repository<Stop>) {}

  async findAll(query: QueryStopsDto) {
    const { page, limit, name } = query;
    const [rows, total] = await this.stops.findAndCount({
      where: name ? { stopName: Like(`%${name}%`) } : {},
      order: { stopId: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return paginate(rows, total, page, limit);
  }

  async create(dto: CreateStopDto): Promise<Stop> {
    if (await this.stops.exists({ where: { stopName: dto.stopName, latitude: dto.latitude, longitude: dto.longitude } })) {
      throw new ConflictException({ message: 'Stop already exists.', errors: [`"${dto.stopName}" already exists at these coordinates.`] });
    }
    const saved = await this.stops.save(this.stops.create({ ...dto, landmark: dto.landmark ?? null }));
    return this.stops.findOneOrFail({ where: { stopId: saved.stopId } });
  }
}

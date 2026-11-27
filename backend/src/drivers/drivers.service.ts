import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser, isAdmin } from '../common/decorators';
import { Role } from '../common/enums';
import { paginate } from '../common/pagination';
import { User } from '../users/user.entity';
import { Driver } from './driver.entity';
import { CreateDriverDto, QueryDriversDto, UpdateDriverDto } from './dto/driver.dto';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(Driver) private readonly drivers: Repository<Driver>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async findAll(query: QueryDriversDto) {
    const { page, limit, status } = query;
    const [rows, total] = await this.drivers.findAndCount({
      where: status ? { driverStatus: status } : {},
      order: { driverId: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return paginate(rows, total, page, limit);
  }

  async findOne(id: number): Promise<Driver> {
    const driver = await this.drivers.findOne({ where: { driverId: id } });
    if (!driver) throw new NotFoundException({ message: 'Driver not found.', errors: [`No driver exists with ID ${id}.`] });
    return driver;
  }

  findByUserId(userId: number): Promise<Driver | null> {
    return this.drivers.findOne({ where: { userId } });
  }

  /** Admin registers a driver profile for an existing user; the user's role becomes Driver. */
  async create(dto: CreateDriverDto): Promise<Driver> {
    if (new Date(dto.licenseExpiry) <= new Date()) {
      throw new BadRequestException({ message: 'Validation failed.', errors: ['licenseExpiry must be a future date.'] });
    }
    const saved = await this.dataSource.transaction(async (m) => {
      const user = await m.findOne(User, { where: { userId: dto.userId } });
      if (!user) throw new NotFoundException({ message: 'User not found.', errors: [`No user exists with ID ${dto.userId}.`] });
      if (await m.exists(Driver, { where: { userId: dto.userId } })) {
        throw new ConflictException({ message: 'User is already a driver.', errors: [`User ${dto.userId} already has a driver profile.`] });
      }
      if (await m.exists(Driver, { where: { licenseNumber: dto.licenseNumber } })) {
        throw new ConflictException({ message: 'License number is already registered.', errors: [`A driver with license ${dto.licenseNumber} already exists.`] });
      }
      await m.update(User, dto.userId, { role: Role.DRIVER });
      return m.save(Driver, m.create(Driver, { ...dto }));
    });
    return this.findOne(saved.driverId);
  }

  /** Admin may change anything; a driver may only change the status of their OWN profile. */
  async update(id: number, dto: UpdateDriverDto, me: AuthUser): Promise<Driver> {
    const driver = await this.findOne(id);
    if (!isAdmin(me)) {
      if (driver.userId !== me.userId) {
        throw new ForbiddenException({ message: 'You are not allowed to update this driver.', errors: ['Drivers can only update their own status.'] });
      }
      if (dto.licenseNumber !== undefined || dto.licenseExpiry !== undefined) {
        throw new ForbiddenException({ message: 'You are not allowed to update this driver.', errors: ['Only administrators can change license details.'] });
      }
    }
    if (dto.licenseNumber && dto.licenseNumber !== driver.licenseNumber && (await this.drivers.exists({ where: { licenseNumber: dto.licenseNumber } }))) {
      throw new ConflictException({ message: 'License number is already registered.', errors: [`A driver with license ${dto.licenseNumber} already exists.`] });
    }
    await this.drivers.update(id, dto);
    return this.findOne(id);
  }
}

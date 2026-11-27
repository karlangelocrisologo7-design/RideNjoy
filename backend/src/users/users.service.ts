import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AuthUser, isAdmin } from '../common/decorators';
import { Role } from '../common/enums';
import { paginate } from '../common/pagination';
import { QueryUsersDto, RegisterUserDto, UpdateUserDto } from './dto/user.dto';
import { User } from './user.entity';

export const BCRYPT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  /** Register a passenger. The role is always Passenger; the password is hashed with bcrypt. */
  async register(dto: RegisterUserDto): Promise<User> {
    const email = dto.email.toLowerCase();
    await this.assertUnique(email, dto.phoneNumber);
    const user = this.users.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email,
      phoneNumber: dto.phoneNumber,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS), // never store plain text
      role: Role.PASSENGER,
    });
    const saved = await this.users.save(user);
    return this.findById(saved.userId); // re-read so PasswordHash is not in the response
  }

  async findAll(query: QueryUsersDto) {
    const { page, limit, role } = query;
    const [rows, total] = await this.users.findAndCount({
      where: role ? { role } : {},
      order: { userId: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return paginate(rows, total, page, limit);
  }

  async findById(id: number): Promise<User> {
    const user = await this.users.findOne({ where: { userId: id } });
    if (!user) throw new NotFoundException({ message: 'User not found.', errors: [`No user exists with ID ${id}.`] });
    return user;
  }

  /** Owner or Admin (Lab 06 Access Control Matrix). */
  async findOne(id: number, me: AuthUser): Promise<User> {
    this.assertOwnerOrAdmin(id, me, 'access this user');
    return this.findById(id);
  }

  async update(id: number, dto: UpdateUserDto, me: AuthUser): Promise<User> {
    this.assertOwnerOrAdmin(id, me, 'update this user');
    if (!isAdmin(me) && (dto.role !== undefined || dto.isActive !== undefined)) {
      throw new ForbiddenException({
        message: 'You are not allowed to change these fields.',
        errors: ['Only administrators can change role or isActive.'],
      });
    }
    const user = await this.findById(id);
    if (dto.phoneNumber && dto.phoneNumber !== user.phoneNumber) await this.assertUnique(undefined, dto.phoneNumber);
    await this.users.update(id, dto);
    return this.findById(id);
  }

  /** DELETE = deactivate: the account can no longer log in, but its history is kept. */
  async deactivate(id: number): Promise<void> {
    await this.findById(id);
    await this.users.update(id, { isActive: false });
  }

  /** Only place the PasswordHash column is read (login / password check). */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.Email = :email', { email: email.toLowerCase() })
      .getOne();
  }

  private assertOwnerOrAdmin(id: number, me: AuthUser, action: string) {
    if (!isAdmin(me) && me.userId !== id) {
      throw new ForbiddenException({ message: `You are not allowed to ${action}.`, errors: [`User ${me.userId} can only ${action.split(' ')[0]} their own account.`] });
    }
  }

  private async assertUnique(email?: string, phoneNumber?: string) {
    if (email && (await this.users.exists({ where: { email } }))) {
      throw new ConflictException({ message: 'Email is already registered.', errors: [`An account with ${email} already exists.`] });
    }
    if (phoneNumber && (await this.users.exists({ where: { phoneNumber } }))) {
      throw new ConflictException({ message: 'Phone number is already registered.', errors: [`An account with ${phoneNumber} already exists.`] });
    }
  }
}

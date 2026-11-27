import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { AuthUser } from '../common/decorators';
import { UsersService } from '../users/users.service';
import { LoginDto } from './auth.dto';
import { LoginAttemptsService, TokenDenylistService } from './security.services';

/** "1h" -> 3600, "30m" -> 1800, "900" -> 900 */
export function toSeconds(value: string): number {
  const m = /^(\d+)\s*([smhd])?$/.exec(value.trim());
  if (!m) return 3600;
  return Number(m[1]) * ({ s: 1, m: 60, h: 3600, d: 86400 }[(m[2] ?? 's') as 's'] ?? 1);
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly attempts: LoginAttemptsService,
    private readonly denylist: TokenDenylistService,
  ) {}

  async login(dto: LoginDto, ip: string) {
    const email = dto.email.toLowerCase();
    this.attempts.assertNotBlocked(ip, email);

    // 1) find the user by email  2) compare the password with the bcrypt hash  3) check IsActive
    const user = await this.usersService.findByEmailWithPassword(email);
    const ok = user ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!user || !ok || !user.isActive) {
      this.attempts.recordFailure(ip, email);
      // one generic message, so attackers cannot tell which emails exist
      throw new UnauthorizedException({ message: 'Invalid email or password.', errors: ['The email or password you entered is incorrect.'] });
    }
    this.attempts.reset(ip, email);

    // 4) generate and sign the JWT (payload: sub, email, role, jti; exp = 1 hour)
    const expiresIn = toSeconds(this.config.get<string>('JWT_EXPIRES_IN', '1h'));
    const accessToken = await this.jwt.signAsync({ sub: user.userId, email: user.email, role: user.role, jti: randomUUID() }, { expiresIn });
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: { userId: user.userId, firstName: user.firstName, role: user.role },
    };
  }

  me(user: AuthUser) {
    return this.usersService.findById(user.userId);
  }

  logout(user: AuthUser) {
    this.denylist.add(user.jti, user.exp);
  }
}

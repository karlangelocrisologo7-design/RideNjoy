import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthUser } from '../common/decorators';
import { Role } from '../common/enums';
import { UsersService } from '../users/users.service';
import { TokenDenylistService } from './security.services';

export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
  jti: string;
  iat: number;
  exp: number;
}

/**
 * passport-jwt verifies the signature (JWT_SECRET) and expiry first.
 * Then we reject logged-out tokens and deactivated accounts (Lab 06 user account table: IsActive).
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
    private readonly denylist: TokenDenylistService,
  ) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration: false, secretOrKey: config.getOrThrow<string>('JWT_SECRET') });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    if (this.denylist.has(payload.jti)) {
      throw new UnauthorizedException({ message: 'Access token has been logged out.', errors: ['Please log in again.'] });
    }
    const user = await this.usersService.findById(payload.sub).catch(() => null);
    if (!user || !user.isActive) {
      throw new UnauthorizedException({ message: 'Account is not active.', errors: ['This account was deactivated or no longer exists.'] });
    }
    // role is read from the database so a role change takes effect immediately
    return { userId: user.userId, email: user.email, role: user.role, jti: payload.jti, exp: payload.exp };
  }
}

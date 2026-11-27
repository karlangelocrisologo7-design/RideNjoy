import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Role } from './enums';

/** What JwtStrategy puts in request.user after verifying a token. */
export interface AuthUser {
  userId: number;
  email: string;
  role: Role;
  jti: string;
  exp: number;
}

export const IS_PUBLIC_KEY = 'isPublic';
/** Route can be called without a token (Lab 06: Public). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
/** Only these roles may call the route (Lab 06 Access Control Matrix). */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Injects the logged-in user taken from the verified JWT. */
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser => ctx.switchToHttp().getRequest().user,
);

export const isAdmin = (user: AuthUser) => user.role === Role.ADMIN;

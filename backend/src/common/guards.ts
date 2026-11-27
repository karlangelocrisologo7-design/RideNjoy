import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { AuthUser, IS_PUBLIC_KEY, ROLES_KEY } from './decorators';
import { Role } from './enums';

/**
 * AUTHENTICATION (Lab 06): registered globally, so every route needs a valid
 * "Authorization: Bearer <token>" unless it is marked @Public(). Fails with 401.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    return isPublic ? true : super.canActivate(context);
  }

  handleRequest<T>(err: unknown, user: T, info: { name?: string } | undefined): T {
    if (err instanceof UnauthorizedException) throw err;
    if (err || !user) {
      const expired = info?.name === 'TokenExpiredError';
      throw new UnauthorizedException({
        message: expired ? 'Access token has expired.' : 'Missing or invalid access token.',
        errors: [expired ? 'Please log in again to get a new token.' : 'Send a valid token in the header: Authorization: Bearer <token>.'],
      });
    }
    return user;
  }
}

/**
 * AUTHORIZATION (Lab 06): compares the user's role with the @Roles() of the route.
 * Deny-by-default for any role that is not listed. Fails with 403.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!roles || roles.length === 0) return true;
    const user: AuthUser | undefined = context.switchToHttp().getRequest().user;
    if (user && roles.includes(user.role)) return true;
    throw new ForbiddenException({
      message: 'You are not allowed to access this resource.',
      errors: [`This action is only for: ${roles.join(', ')}.`],
    });
  }
}

import {
  type CanActivate,
  createParamDecorator,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { getEnv } from '@ops/config';
import type { Request } from 'express';
import { AuthService, type CurrentAdmin } from './auth.service.js';

export const COOKIE = 'ops_admin';

export const readToken = (req: Request): string | undefined =>
  req.headers.cookie
    ?.split('; ')
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

type AdminRequest = Request & { admin?: CurrentAdmin };

/** Changes must come from the admin panel, not from another website. */
@Injectable()
export class SameSiteGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (req.method !== 'GET' && req.headers.origin !== getEnv().ADMIN_ORIGIN) {
      throw new ForbiddenException('This must come from the admin panel.');
    }
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AdminRequest>();
    const token = readToken(req);
    req.admin = token ? await this.auth.findSession(token) : undefined;
    if (!req.admin) throw new UnauthorizedException('Log in first.');
    return true;
  }
}

/** The logged-in super admin. Only behind `AdminGuard`. */
export const Me = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AdminRequest>().admin,
);

import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { AdminRequest } from './admin-request.js';
import { readSessionCookie } from './session-cookie.js';
import { SessionService } from './session.service.js';

/** Lets only logged-in admins through. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AdminRequest>();
    const token = readSessionCookie(req);
    req.admin = token ? await this.sessions.findAdmin(token) : undefined;
    if (!req.admin) throw new UnauthorizedException('Log in first.');
    return true;
  }
}

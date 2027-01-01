import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { getEnv } from '@ops/config';
import type { Request } from 'express';

/** Changes must come from the admin panel, not from another website. */
@Injectable()
export class AdminOriginGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    if (req.method !== 'GET' && req.headers.origin !== getEnv().ADMIN_ORIGIN) {
      throw new ForbiddenException('This must come from the admin panel.');
    }
    return true;
  }
}

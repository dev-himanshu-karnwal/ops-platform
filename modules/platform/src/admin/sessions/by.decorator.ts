import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Actor } from './actor.js';
import type { AdminRequest } from './admin-request.js';

/** The `Actor` behind this request. Only behind `AdminGuard`. */
export const By = createParamDecorator(
  (_: unknown, context: ExecutionContext): Actor => {
    const req = context.switchToHttp().getRequest<AdminRequest>();
    return { adminId: req.admin!.id, ip: req.ip! };
  },
);

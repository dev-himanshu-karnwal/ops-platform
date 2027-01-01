import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Ip,
  UseGuards,
} from '@nestjs/common';
import type { AdminSession } from '@ops/contracts';
import { AdminOriginGuard } from './admin-origin.guard.js';
import { AdminGuard } from './admin.guard.js';
import type { CurrentAdmin } from './current-admin.js';
import { Me } from './me.decorator.js';
import { SessionService } from './session.service.js';

/** Where I'm logged in. */
@Controller('admin/me/sessions')
@UseGuards(AdminOriginGuard, AdminGuard)
export class SessionsController {
  constructor(private readonly sessions: SessionService) {}

  @Get()
  list(@Me() me: CurrentAdmin): Promise<AdminSession[]> {
    return this.sessions.list(me);
  }

  /** Every session except this one. */
  @Delete()
  @HttpCode(204)
  endOthers(@Me() me: CurrentAdmin, @Ip() ip: string): Promise<void> {
    return this.sessions.endOthers(me, ip);
  }
}

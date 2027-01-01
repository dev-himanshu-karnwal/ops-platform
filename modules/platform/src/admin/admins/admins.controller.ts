import { Controller, Get, UseGuards } from '@nestjs/common';
import type { Admin } from '@ops/contracts';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import type { CurrentAdmin } from '../sessions/current-admin.js';
import { Me } from '../sessions/me.decorator.js';
import { AdminsService } from './admins.service.js';

@Controller('admin/admins')
@UseGuards(AdminOriginGuard, AdminGuard)
export class AdminsController {
  constructor(private readonly admins: AdminsService) {}

  @Get()
  list(@Me() me: CurrentAdmin): Promise<Admin[]> {
    return this.admins.list(me.id);
  }
}

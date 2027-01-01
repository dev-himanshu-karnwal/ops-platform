import {
  Body,
  Controller,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { type SuspendTenant, suspendTenantSchema } from '@ops/contracts';
import { ZodPipe } from '../../common/validation/zod.pipe.js';
import type { Actor } from '../sessions/actor.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import { By } from '../sessions/by.decorator.js';
import { TenantStatusService } from './tenant-status.service.js';

@Controller('admin/tenants/:id')
@UseGuards(AdminOriginGuard, AdminGuard)
export class TenantStatusController {
  constructor(private readonly status: TenantStatusService) {}

  @Post('suspend')
  @HttpCode(204)
  suspend(
    @By() by: Actor,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(suspendTenantSchema)) { reason }: SuspendTenant,
  ): Promise<void> {
    return this.status.suspend(by, id, reason);
  }

  @Post('reactivate')
  @HttpCode(204)
  reactivate(
    @By() by: Actor,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.status.reactivate(by, id);
  }
}

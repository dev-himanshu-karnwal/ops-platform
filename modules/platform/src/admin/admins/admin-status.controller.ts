import {
  Controller,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { Actor } from '../sessions/actor.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import { By } from '../sessions/by.decorator.js';
import { AdminStatusService } from './admin-status.service.js';

@Controller('admin/admins/:id')
@UseGuards(AdminOriginGuard, AdminGuard)
export class AdminStatusController {
  constructor(private readonly status: AdminStatusService) {}

  @Post('disable')
  @HttpCode(204)
  disable(
    @By() by: Actor,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.status.disable(by, id);
  }

  @Post('enable')
  @HttpCode(204)
  enable(
    @By() by: Actor,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.status.enable(by, id);
  }
}

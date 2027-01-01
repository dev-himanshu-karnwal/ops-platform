import {
  Body,
  Controller,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  type TenantModule,
  tenantModuleSchema,
  type SetModule,
  setModuleSchema,
} from '@ops/contracts';
import { ZodPipe } from '../../common/validation/zod.pipe.js';
import type { Actor } from '../sessions/actor.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import { By } from '../sessions/by.decorator.js';
import { TenantModulesService } from './tenant-modules.service.js';

@Controller('admin/tenants/:id/modules')
@UseGuards(AdminOriginGuard, AdminGuard)
export class TenantModulesController {
  constructor(private readonly modules: TenantModulesService) {}

  @Put(':module')
  @HttpCode(204)
  set(
    @By() by: Actor,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('module', new ZodPipe(tenantModuleSchema)) module: TenantModule,
    @Body(new ZodPipe(setModuleSchema)) { on }: SetModule,
  ): Promise<void> {
    return this.modules.set(by, id, module, on);
  }
}

import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  type Tenant,
  type CreateTenant,
  createTenantSchema,
  type UpdateTenant,
  updateTenantSchema,
} from '@ops/contracts';
import { ZodPipe } from '../../common/validation/zod.pipe.js';
import type { Actor } from '../sessions/actor.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import { By } from '../sessions/by.decorator.js';
import { TenantsService } from './tenants.service.js';

@Controller('admin/tenants')
@UseGuards(AdminOriginGuard, AdminGuard)
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @Get()
  list(): Promise<Tenant[]> {
    return this.tenants.list();
  }

  @Post()
  @HttpCode(204)
  create(
    @By() by: Actor,
    @Body(new ZodPipe(createTenantSchema)) body: CreateTenant,
  ): Promise<void> {
    return this.tenants.create(by, body);
  }

  @Patch(':id')
  @HttpCode(204)
  update(
    @By() by: Actor,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(updateTenantSchema)) body: UpdateTenant,
  ): Promise<void> {
    return this.tenants.update(by, id, body);
  }
}

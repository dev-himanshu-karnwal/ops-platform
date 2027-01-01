import { Controller, Get, UseGuards } from '@nestjs/common';
import type { TenantCounts } from '@ops/contracts';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import { TenantCountsService } from './tenant-counts.service.js';

// Not under "admin/tenants", where "counts" could be a tenant's slug
@Controller('admin/tenant-counts')
@UseGuards(AdminOriginGuard, AdminGuard)
export class TenantCountsController {
  constructor(private readonly counts: TenantCountsService) {}

  @Get()
  get(): Promise<TenantCounts> {
    return this.counts.get();
  }
}

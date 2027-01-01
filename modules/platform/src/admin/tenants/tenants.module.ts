import { Module } from '@nestjs/common';
import { SessionsModule } from '../sessions/sessions.module.js';
import { TenantsController } from './tenants.controller.js';
import { TenantsService } from './tenants.service.js';
import { TenantModulesController } from './tenant-modules.controller.js';
import { TenantModulesService } from './tenant-modules.service.js';
import { TenantStatusController } from './tenant-status.controller.js';
import { TenantStatusService } from './tenant-status.service.js';
import { TenantRepository } from './tenant.repository.js';

@Module({
  imports: [SessionsModule],
  controllers: [
    TenantsController,
    TenantModulesController,
    TenantStatusController,
  ],
  providers: [
    TenantsService,
    TenantModulesService,
    TenantStatusService,
    TenantRepository,
  ],
})
export class TenantsModule {}

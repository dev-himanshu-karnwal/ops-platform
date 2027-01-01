import { Injectable, NotFoundException } from '@nestjs/common';
import type { TenantModule } from '@ops/contracts';
import type { Actor } from '../sessions/actor.js';
import { TenantRepository } from './tenant.repository.js';

@Injectable()
export class TenantModulesService {
  constructor(private readonly tenants: TenantRepository) {}

  /** Setting a module to what it already is does nothing. */
  async set(
    by: Actor,
    id: string,
    module: TenantModule,
    on: boolean,
  ): Promise<void> {
    if (!(await this.tenants.setModule(by, id, module, on))) {
      throw new NotFoundException('There is no such tenant.');
    }
  }
}

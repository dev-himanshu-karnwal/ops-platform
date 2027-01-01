import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Tenant, CreateTenant, UpdateTenant } from '@ops/contracts';
import { isDuplicate } from '../../common/database/is-duplicate.js';
import type { Actor } from '../sessions/actor.js';
import { TenantRepository } from './tenant.repository.js';

@Injectable()
export class TenantsService {
  constructor(private readonly tenants: TenantRepository) {}

  list(): Promise<Tenant[]> {
    return this.tenants.list();
  }

  async create(by: Actor, tenant: CreateTenant): Promise<void> {
    try {
      await this.tenants.create(by, tenant);
    } catch (err) {
      if (!isDuplicate(err)) throw err;
      throw new ConflictException('This slug is already taken.');
    }
  }

  async update(by: Actor, id: string, details: UpdateTenant): Promise<void> {
    if (!(await this.tenants.update(by, id, details))) {
      throw new NotFoundException('There is no such tenant.');
    }
  }
}

import { Injectable } from '@nestjs/common';
import type { TenantCounts } from '@ops/contracts';
import { TenantRepository } from './tenant.repository.js';

@Injectable()
export class TenantCountsService {
  constructor(private readonly tenants: TenantRepository) {}

  get(): Promise<TenantCounts> {
    return this.tenants.count();
  }
}

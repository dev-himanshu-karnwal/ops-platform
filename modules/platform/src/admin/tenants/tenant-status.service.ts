import { ConflictException, Injectable } from '@nestjs/common';
import type { Actor } from '../sessions/actor.js';
import { TenantRepository } from './tenant.repository.js';

@Injectable()
export class TenantStatusService {
  constructor(private readonly tenants: TenantRepository) {}

  async suspend(by: Actor, id: string, reason: string): Promise<void> {
    if (!(await this.tenants.suspend(by, id, reason))) {
      throw new ConflictException('This is not an active tenant.');
    }
  }

  async reactivate(by: Actor, id: string): Promise<void> {
    if (!(await this.tenants.reactivate(by, id))) {
      throw new ConflictException('This is not a suspended tenant.');
    }
  }
}

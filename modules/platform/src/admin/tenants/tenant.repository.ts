import { Injectable } from '@nestjs/common';
import type {
  Tenant,
  TenantModule,
  CreateTenant,
  UpdateTenant,
} from '@ops/contracts';
import { AdminDatabase } from '@ops/db';
import type { Actor } from '../sessions/actor.js';

/** Tenants in the database. Each change also writes to the activity log. */
@Injectable()
export class TenantRepository {
  constructor(private readonly db: AdminDatabase) {}

  /** Newest first. */
  async list(): Promise<Tenant[]> {
    const rows = await this.db.call('platform', 'admin_list_tenants');
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      timezone: row.timezone,
      modules: row.modules,
      suspendedReason: row.suspended_reason,
      createdAt: row.created_at,
    }));
  }

  async create(by: Actor, tenant: CreateTenant): Promise<void> {
    await this.db.call('platform', 'admin_create_tenant', [
      by.adminId,
      tenant.name,
      tenant.slug,
      tenant.timezone,
      tenant.modules,
      by.ip,
    ]);
  }

  /** False if there is no such tenant. */
  async update(
    by: Actor,
    id: string,
    { name, timezone }: UpdateTenant,
  ): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_update_tenant', [
      by.adminId,
      id,
      name,
      timezone,
      by.ip,
    ]);
    return row!.admin_update_tenant;
  }

  /** False if there is no such tenant. */
  async setModule(
    by: Actor,
    id: string,
    module: TenantModule,
    on: boolean,
  ): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_set_tenant_module', [
      by.adminId,
      id,
      module,
      on,
      by.ip,
    ]);
    return row!.admin_set_tenant_module;
  }

  /** False if there is no such tenant, or it is already suspended. */
  async suspend(by: Actor, id: string, reason: string): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_suspend_tenant', [
      by.adminId,
      id,
      reason,
      by.ip,
    ]);
    return row!.admin_suspend_tenant;
  }

  /** False if there is no such tenant, or it isn't suspended. */
  async reactivate(by: Actor, id: string): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_reactivate_tenant', [
      by.adminId,
      id,
      by.ip,
    ]);
    return row!.admin_reactivate_tenant;
  }
}

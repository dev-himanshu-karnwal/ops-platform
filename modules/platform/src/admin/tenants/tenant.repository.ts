import { Injectable } from '@nestjs/common';
import {
  type CreateTenant,
  type Tenant,
  TENANT_PAGE_SIZE,
  type TenantCounts,
  type TenantFilter,
  type TenantList,
  type TenantModule,
  type TenantStatus,
  type UpdateTenant,
} from '@ops/contracts';
import { AdminDatabase } from '@ops/db';
import type { Actor } from '../sessions/actor.js';

const statusOf = (suspendedAt: Date | null): TenantStatus =>
  suspendedAt ? 'suspended' : 'active';

/** Tenants in the database. Each change also writes to the activity log. */
@Injectable()
export class TenantRepository {
  constructor(private readonly db: AdminDatabase) {}

  /** One page, and how many match in all. */
  async list(filter: TenantFilter): Promise<TenantList> {
    const rows = await this.db.call('platform', 'admin_list_tenants', [
      filter.status ? filter.status === 'suspended' : null,
      filter.module ?? null,
      filter.search || null,
      filter.sort,
      TENANT_PAGE_SIZE,
      (filter.page - 1) * TENANT_PAGE_SIZE,
    ]);
    return {
      tenants: rows.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        modules: row.modules,
        status: statusOf(row.suspended_at),
        createdAt: row.created_at,
      })),
      total: rows[0]?.total_count ?? 0,
    };
  }

  async find(slug: string): Promise<Tenant | undefined> {
    const [row] = await this.db.call('platform', 'admin_get_tenant', [slug]);
    return (
      row && {
        id: row.id,
        name: row.name,
        slug: row.slug,
        timezone: row.timezone,
        modules: row.modules,
        status: statusOf(row.suspended_at),
        suspendedReason: row.suspended_reason,
        suspendedAt: row.suspended_at,
        suspendedBy: row.suspended_by,
        createdAt: row.created_at,
        createdBy: row.created_by,
      }
    );
  }

  async count(): Promise<TenantCounts> {
    const [row] = await this.db.call('platform', 'admin_count_tenants');
    return {
      active: row!.active,
      suspended: row!.suspended,
      byModule: row!.by_module,
    };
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

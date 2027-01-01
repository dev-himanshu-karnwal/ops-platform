import { Injectable } from '@nestjs/common';
import type { ActivityEntry, ActivityFilter } from '@ops/contracts';
import { AdminDatabase } from '@ops/db';

/** The activity log in the database. Nothing can change or delete an entry. */
@Injectable()
export class ActivityRepository {
  constructor(private readonly db: AdminDatabase) {}

  /** Newest first. */
  async list(filter: ActivityFilter, limit: number): Promise<ActivityEntry[]> {
    const rows = await this.db.call('platform', 'admin_list_activity', [
      filter.tenantId ?? null,
      filter.adminId ?? null,
      filter.type ?? null,
      filter.search || null,
      filter.before ?? null,
      limit,
    ]);
    return rows.map((row) => ({
      id: row.id,
      at: row.created_at,
      action: row.action,
      details: row.details,
      ip: row.ip,
      adminName: row.admin_name,
      targetAdminName: row.target_admin_name,
      tenant: row.tenant_slug && {
        name: row.tenant_name,
        slug: row.tenant_slug,
      },
    }));
  }
}

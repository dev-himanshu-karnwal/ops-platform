import { Injectable } from '@nestjs/common';
import { AdminDatabase } from '@ops/db';
import type { CurrentAdmin } from './current-admin.js';

export interface SessionRecord {
  id: string;
  ip: string | null;
  userAgent: string | null;
  lastUsedAt: Date;
}

/** Admin sessions in the database. */
@Injectable()
export class SessionRepository {
  constructor(private readonly db: AdminDatabase) {}

  /** False if the account is disabled. */
  async create(
    adminId: string,
    tokenHash: Buffer,
    ip: string,
    userAgent: string,
  ): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_login', [
      adminId,
      tokenHash,
      ip,
      userAgent,
    ]);
    return row!.admin_login;
  }

  /** Also marks the session as used. Nothing if it has ended. */
  async use(tokenHash: Buffer): Promise<CurrentAdmin | undefined> {
    const [row] = await this.db.call('platform', 'admin_use_session', [
      tokenHash,
    ]);
    return (
      row && {
        id: row.admin_id,
        sessionId: row.session_id,
        name: row.name,
        email: row.email,
      }
    );
  }

  async list(adminId: string): Promise<SessionRecord[]> {
    const rows = await this.db.call('platform', 'admin_list_sessions', [
      adminId,
    ]);
    return rows.map((row) => ({
      id: row.id,
      ip: row.ip,
      userAgent: row.user_agent,
      lastUsedAt: row.last_used_at,
    }));
  }

  async end(tokenHash: Buffer): Promise<void> {
    await this.db.call('platform', 'admin_logout', [tokenHash]);
  }

  async endOthers(
    adminId: string,
    keepSessionId: string,
    ip: string,
  ): Promise<void> {
    await this.db.call('platform', 'admin_logout_others', [
      adminId,
      keepSessionId,
      ip,
    ]);
  }
}

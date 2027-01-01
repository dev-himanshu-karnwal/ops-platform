import { Injectable } from '@nestjs/common';
import { AdminDatabase } from '@ops/db';
import type { Actor } from '../sessions/actor.js';

export interface AdminLogin {
  id: string;
  passwordHash: string;
}

export interface AdminRecord {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  lastLoginAt: Date | null;
}

/** Admin accounts in the database. */
@Injectable()
export class AdminRepository {
  constructor(private readonly db: AdminDatabase) {}

  /** Oldest first. */
  async list(): Promise<AdminRecord[]> {
    const rows = await this.db.call('platform', 'admin_list');
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      isActive: row.is_active,
      lastLoginAt: row.last_login_at,
    }));
  }

  /** Also logs them out everywhere. False if nothing changed. */
  async setActive(by: Actor, id: string, active: boolean): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_set_active', [
      by.adminId,
      id,
      active,
      by.ip,
    ]);
    return row!.admin_set_active;
  }

  async create(
    name: string,
    email: string,
    passwordHash: string,
  ): Promise<void> {
    await this.db.call('platform', 'admin_create', [name, email, passwordHash]);
  }

  async findLogin(email: string): Promise<AdminLogin | undefined> {
    const [row] = await this.db.call('platform', 'admin_find_login', [email]);
    return row && { id: row.id, passwordHash: row.password_hash };
  }

  async logFailedLogin(email: string, ip: string): Promise<void> {
    await this.db.call('platform', 'admin_login_failed', [email, ip]);
  }

  /** Also ends every session except `keepSessionId`. */
  async changePassword(
    id: string,
    keepSessionId: string,
    passwordHash: string,
    ip: string,
  ): Promise<void> {
    await this.db.call('platform', 'admin_change_password', [
      id,
      keepSessionId,
      passwordHash,
      ip,
    ]);
  }
}

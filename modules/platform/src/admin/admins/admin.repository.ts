import { Injectable } from '@nestjs/common';
import { AdminDatabase } from '@ops/db';

export interface AdminLogin {
  id: string;
  passwordHash: string;
}

/** Admin accounts in the database. */
@Injectable()
export class AdminRepository {
  constructor(private readonly db: AdminDatabase) {}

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

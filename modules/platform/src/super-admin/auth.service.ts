import { createHash, randomBytes } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { AdminSession, ChangePassword, Login } from '@ops/contracts';
import { AdminDatabase } from '@ops/db';
import { Attempts } from './attempts.js';
import { checkPassword, hashPassword } from './password.js';

const MAX_TRIES = 5;
// Across all emails, so one address can't try a password on many accounts.
const MAX_TRIES_PER_IP = 30;

const hashToken = (token: string) =>
  createHash('sha256').update(token).digest();

/** The logged-in super admin. */
export interface CurrentAdmin {
  id: string;
  sessionId: string;
  name: string;
  email: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly db: AdminDatabase,
    private readonly attempts: Attempts,
  ) {}

  /** Returns the token for the cookie. */
  async login(
    { email, password }: Login,
    ip: string,
    userAgent = '',
  ): Promise<string> {
    const key = `admin-login:${ip}:${email}`;
    await this.attempts.count(`admin-login:${ip}`, MAX_TRIES_PER_IP);
    await this.attempts.count(key, MAX_TRIES);

    const [account] = await this.db.call('platform', 'admin_find_login', [
      email,
    ]);
    const token = randomBytes(32).toString('base64url');
    const loggedIn =
      (await checkPassword(account?.password_hash, password)) &&
      (await this.startSession(account!.id, token, ip, userAgent));
    if (!loggedIn) {
      await this.db.call('platform', 'admin_login_failed', [email, ip]);
      // The same for a wrong email, a wrong password and a disabled account.
      throw new UnauthorizedException('Wrong email or password.');
    }
    await this.attempts.clear(key);
    return token;
  }

  /** False if the account is disabled. */
  private async startSession(
    id: string,
    token: string,
    ip: string,
    userAgent: string,
  ): Promise<boolean> {
    const [row] = await this.db.call('platform', 'admin_login', [
      id,
      hashToken(token),
      ip,
      userAgent.slice(0, 300),
    ]);
    return row?.admin_login;
  }

  async findSession(token: string): Promise<CurrentAdmin | undefined> {
    const [row] = await this.db.call('platform', 'admin_use_session', [
      hashToken(token),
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

  async logout(token: string): Promise<void> {
    await this.db.call('platform', 'admin_logout', [hashToken(token)]);
  }

  async changePassword(
    me: CurrentAdmin,
    { current, next }: ChangePassword,
    ip: string,
  ): Promise<void> {
    const key = `admin-password:${me.id}`;
    await this.attempts.count(key, MAX_TRIES);
    const [account] = await this.db.call('platform', 'admin_find_login', [
      me.email,
    ]);
    if (!(await checkPassword(account?.password_hash, current))) {
      throw new BadRequestException('Your current password is wrong.');
    }
    await this.db.call('platform', 'admin_change_password', [
      me.id,
      me.sessionId,
      await hashPassword(next),
      ip,
    ]);
    await this.attempts.clear(key);
  }

  async sessions(me: CurrentAdmin): Promise<AdminSession[]> {
    const rows = await this.db.call('platform', 'admin_list_sessions', [me.id]);
    return rows.map((row) => ({
      id: row.id,
      ip: row.ip,
      userAgent: row.user_agent,
      lastUsedAt: row.last_used_at,
      current: row.id === me.sessionId,
    }));
  }

  async logoutOthers(me: CurrentAdmin, ip: string): Promise<void> {
    await this.db.call('platform', 'admin_logout_others', [
      me.id,
      me.sessionId,
      ip,
    ]);
  }
}

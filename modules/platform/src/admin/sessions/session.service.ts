import { Injectable } from '@nestjs/common';
import type { AdminSession } from '@ops/contracts';
import type { CurrentAdmin } from './current-admin.js';
import { SessionRepository } from './session.repository.js';
import { createToken, hashToken } from './session-token.js';

const MAX_USER_AGENT = 300;

@Injectable()
export class SessionService {
  constructor(private readonly sessions: SessionRepository) {}

  /** Returns the new session's token, or nothing if the account is disabled. */
  async start(
    adminId: string,
    ip: string,
    userAgent = '',
  ): Promise<string | undefined> {
    const token = createToken();
    const started = await this.sessions.create(
      adminId,
      hashToken(token),
      ip,
      userAgent.slice(0, MAX_USER_AGENT),
    );
    return started ? token : undefined;
  }

  findAdmin(token: string): Promise<CurrentAdmin | undefined> {
    return this.sessions.use(hashToken(token));
  }

  async list(me: CurrentAdmin): Promise<AdminSession[]> {
    const sessions = await this.sessions.list(me.id);
    return sessions.map((session) => ({
      ...session,
      current: session.id === me.sessionId,
    }));
  }

  end(token: string): Promise<void> {
    return this.sessions.end(hashToken(token));
  }

  endOthers(me: CurrentAdmin, ip: string): Promise<void> {
    return this.sessions.endOthers(me.id, me.sessionId, ip);
  }
}

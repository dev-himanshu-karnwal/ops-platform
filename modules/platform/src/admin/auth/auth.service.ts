import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { Login } from '@ops/contracts';
import { PasswordHasher } from '../../common/passwords/password-hasher.js';
import { AdminRepository } from '../admins/admin.repository.js';
import { SessionService } from '../sessions/session.service.js';
import { LoginLimiter } from './login-limiter.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly admins: AdminRepository,
    private readonly sessions: SessionService,
    private readonly passwords: PasswordHasher,
    private readonly limiter: LoginLimiter,
  ) {}

  /** Returns the session's token. */
  async login(login: Login, ip: string, userAgent?: string): Promise<string> {
    await this.limiter.count(ip, login.email);
    const token = await this.startSession(login, ip, userAgent);
    if (!token) {
      await this.admins.logFailedLogin(login.email, ip);
      // The same for a wrong email, a wrong password and a disabled account.
      throw new UnauthorizedException('Wrong email or password.');
    }
    await this.limiter.clear(ip, login.email);
    return token;
  }

  logout(token: string): Promise<void> {
    return this.sessions.end(token);
  }

  private async startSession(
    { email, password }: Login,
    ip: string,
    userAgent?: string,
  ): Promise<string | undefined> {
    const admin = await this.admins.findLogin(email);
    const matches = await this.passwords.matches(admin?.passwordHash, password);
    return admin && matches
      ? this.sessions.start(admin.id, ip, userAgent)
      : undefined;
  }
}

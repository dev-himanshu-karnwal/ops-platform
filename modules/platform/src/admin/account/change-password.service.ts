import { BadRequestException, Injectable } from '@nestjs/common';
import type { ChangePassword } from '@ops/contracts';
import { AttemptLimiter } from '../../common/attempts/attempt-limiter.js';
import { PasswordHasher } from '../../common/passwords/password-hasher.js';
import { AdminRepository } from '../admins/admin.repository.js';
import type { CurrentAdmin } from '../sessions/current-admin.js';

const MAX_TRIES = 5;

@Injectable()
export class ChangePasswordService {
  constructor(
    private readonly admins: AdminRepository,
    private readonly passwords: PasswordHasher,
    private readonly attempts: AttemptLimiter,
  ) {}

  /** Also logs out the other devices. */
  async change(
    me: CurrentAdmin,
    { current, next }: ChangePassword,
    ip: string,
  ): Promise<void> {
    const key = `admin-password:${me.id}`;
    await this.attempts.count(key, MAX_TRIES);
    const login = await this.admins.findLogin(me.email);
    if (!(await this.passwords.matches(login?.passwordHash, current))) {
      throw new BadRequestException('Your current password is wrong.');
    }
    const passwordHash = await this.passwords.hash(next);
    await this.admins.changePassword(me.id, me.sessionId, passwordHash, ip);
    await this.attempts.clear(key);
  }
}

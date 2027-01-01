import { Injectable } from '@nestjs/common';
import { AttemptLimiter } from '../../common/attempts/attempt-limiter.js';

const MAX_PER_ACCOUNT = 5;
// Across all emails, so one address can't try a password on many accounts.
const MAX_PER_IP = 30;

const ipKey = (ip: string) => `admin-login:${ip}`;
const accountKey = (ip: string, email: string) => `admin-login:${ip}:${email}`;

/** The limits on login tries. */
@Injectable()
export class LoginLimiter {
  constructor(private readonly attempts: AttemptLimiter) {}

  async count(ip: string, email: string): Promise<void> {
    await this.attempts.count(ipKey(ip), MAX_PER_IP);
    await this.attempts.count(accountKey(ip, email), MAX_PER_ACCOUNT);
  }

  clear(ip: string, email: string): Promise<void> {
    return this.attempts.clear(accountKey(ip, email));
  }
}

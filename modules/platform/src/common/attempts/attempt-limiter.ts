import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AttemptStore } from './attempt-store.js';

const WAIT_SECONDS = 15 * 60;

/** Decides when someone has tried too often. */
@Injectable()
export class AttemptLimiter {
  constructor(private readonly store: AttemptStore) {}

  /** Call before checking the password, so parallel tries count too. */
  async count(key: string, max: number): Promise<void> {
    if ((await this.store.add(key, WAIT_SECONDS)) > max) {
      throw new HttpException(
        'Too many tries. Wait 15 minutes and try again.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  clear(key: string): Promise<void> {
    return this.store.clear(key);
  }
}

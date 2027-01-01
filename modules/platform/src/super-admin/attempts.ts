import {
  HttpException,
  HttpStatus,
  Injectable,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { redisConnection } from '@ops/config';
import { Redis } from 'ioredis';

const WAIT_SECONDS = 15 * 60;

/** Counts tries in Redis, so the limit holds across restarts and servers. */
@Injectable()
export class Attempts implements OnApplicationShutdown {
  private readonly redis = new Redis({
    ...redisConnection(),
    maxRetriesPerRequest: 1,
  });

  constructor() {
    // Without a listener, every lost connection would print a stack trace.
    this.redis.on('error', (err) => console.error('Redis:', err.message));
  }

  /** Call before checking the password, so parallel tries count too. */
  async count(key: string, max: number): Promise<void> {
    const results = await this.redis
      .multi()
      .incr(`attempts:${key}`)
      .expire(`attempts:${key}`, WAIT_SECONDS, 'NX')
      .exec();
    const [error, tries] = results![0]!;
    if (error) throw error;
    if ((tries as number) > max) {
      throw new HttpException(
        'Too many tries. Wait 15 minutes and try again.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  async clear(key: string): Promise<void> {
    await this.redis.del(`attempts:${key}`);
  }

  onApplicationShutdown(): void {
    this.redis.disconnect();
  }
}

import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { redisConnection } from '@ops/config';
import { Redis } from 'ioredis';
import { AttemptStore } from './attempt-store.js';

const redisKey = (key: string) => `attempts:${key}`;

/** Redis keeps the count across restarts and servers. */
@Injectable()
export class RedisAttemptStore
  extends AttemptStore
  implements OnApplicationShutdown
{
  private readonly redis = new Redis({
    ...redisConnection(),
    maxRetriesPerRequest: 1,
  });

  constructor() {
    super();
    // Without a listener, every lost connection would print a stack trace.
    this.redis.on('error', (err) => console.error('Redis:', err.message));
  }

  async add(key: string, seconds: number): Promise<number> {
    const results = await this.redis
      .multi()
      .incr(redisKey(key))
      .expire(redisKey(key), seconds, 'NX')
      .exec();
    const [error, tries] = results![0]!;
    if (error) throw error;
    return tries as number;
  }

  async clear(key: string): Promise<void> {
    await this.redis.del(redisKey(key));
  }

  onApplicationShutdown(): void {
    this.redis.disconnect();
  }
}

import { Module } from '@nestjs/common';
import { AttemptLimiter } from './attempt-limiter.js';
import { AttemptStore } from './attempt-store.js';
import { RedisAttemptStore } from './redis-attempt-store.js';

@Module({
  providers: [
    AttemptLimiter,
    { provide: AttemptStore, useClass: RedisAttemptStore },
  ],
  exports: [AttemptLimiter],
})
export class AttemptsModule {}

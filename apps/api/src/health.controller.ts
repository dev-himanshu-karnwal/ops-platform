import { InjectQueue } from '@nestjs/bullmq';
import { Controller, Get } from '@nestjs/common';
import type { Health } from '@ops/contracts';
import { Database } from '@ops/db';
import { TEST_QUEUE } from '@ops/events';
import { Queue } from 'bullmq';

@Controller('health')
export class HealthController {
  constructor(
    private readonly db: Database,
    @InjectQueue(TEST_QUEUE) private readonly queue: Queue,
  ) {}

  // Either call throws if its service is down, which returns a 500.
  @Get()
  async health(): Promise<Health> {
    await Promise.all([
      this.db.call('platform', 'ping'),
      this.queue.getJobCounts(),
    ]);
    return { status: 'ok', database: 'up', redis: 'up' };
  }
}

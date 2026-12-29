import { InjectQueue } from '@nestjs/bullmq';
import { Controller, Post } from '@nestjs/common';
import type { TestJob } from '@ops/contracts';
import { TEST_QUEUE, type TestJobData } from '@ops/events';
import { Queue } from 'bullmq';

// Dummy endpoint: queues a job that the worker app logs.
@Controller('test')
export class TestController {
  constructor(
    @InjectQueue(TEST_QUEUE) private readonly queue: Queue<TestJobData>,
  ) {}

  @Post('job')
  async job(): Promise<TestJob> {
    const job = await this.queue.add(
      'hello',
      { message: 'Hello from the API' },
      { removeOnComplete: 100, removeOnFail: 100 },
    );
    return { jobId: String(job.id) };
  }
}

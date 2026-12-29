import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { TEST_QUEUE, type TestJobData } from '@ops/events';
import type { Job } from 'bullmq';

@Processor(TEST_QUEUE)
export class TestProcessor extends WorkerHost {
  private readonly logger = new Logger(TestProcessor.name);

  async process(job: Job<TestJobData>): Promise<void> {
    this.logger.log(`Job ${job.id}: ${job.data.message}`);
  }
}

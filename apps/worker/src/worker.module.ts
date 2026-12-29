import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { redisConnection } from '@ops/config';
import { TEST_QUEUE } from '@ops/events';
import { TestProcessor } from './test.processor.js';

@Module({
  imports: [
    BullModule.forRoot({ connection: redisConnection() }),
    BullModule.registerQueue({ name: TEST_QUEUE }),
  ],
  providers: [TestProcessor],
})
export class WorkerModule {}

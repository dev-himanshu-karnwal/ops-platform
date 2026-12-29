import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { redisConnection } from '@ops/config';
import { DatabaseModule } from '@ops/db';
import { TEST_QUEUE } from '@ops/events';
import { AssetsModule } from '@ops/module-assets';
import { CmsModule } from '@ops/module-cms';
import { CrmModule } from '@ops/module-crm';
import { HrmsModule } from '@ops/module-hrms';
import { PlatformModule } from '@ops/module-platform';
import { ProjectsModule } from '@ops/module-projects';
import { HealthController } from './health.controller.js';
import { TestController } from './test.controller.js';

@Module({
  imports: [
    DatabaseModule,
    BullModule.forRoot({ connection: redisConnection() }),
    BullModule.registerQueue({ name: TEST_QUEUE }),
    PlatformModule,
    HrmsModule,
    CrmModule,
    ProjectsModule,
    AssetsModule,
    CmsModule,
  ],
  controllers: [HealthController, TestController],
})
export class AppModule {}

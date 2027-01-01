import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  type ActivityFilter,
  activityFilterSchema,
  type ActivityPage,
} from '@ops/contracts';
import { ZodPipe } from '../../common/validation/zod.pipe.js';
import { AdminOriginGuard } from '../sessions/admin-origin.guard.js';
import { AdminGuard } from '../sessions/admin.guard.js';
import { ActivityService } from './activity.service.js';

@Controller('admin/activity')
@UseGuards(AdminOriginGuard, AdminGuard)
export class ActivityController {
  constructor(private readonly activity: ActivityService) {}

  @Get()
  page(
    @Query(new ZodPipe(activityFilterSchema)) filter: ActivityFilter,
  ): Promise<ActivityPage> {
    return this.activity.page(filter);
  }
}

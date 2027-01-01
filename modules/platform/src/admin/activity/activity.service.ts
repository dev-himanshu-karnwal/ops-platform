import { Injectable } from '@nestjs/common';
import type { ActivityFilter, ActivityPage } from '@ops/contracts';
import { ActivityRepository } from './activity.repository.js';

@Injectable()
export class ActivityService {
  constructor(private readonly activity: ActivityRepository) {}

  async page(filter: ActivityFilter): Promise<ActivityPage> {
    // One extra entry tells us whether there are more.
    const found = await this.activity.list(filter, filter.limit + 1);
    const entries = found.slice(0, filter.limit);
    return {
      entries,
      next: found.length > filter.limit ? entries.at(-1)!.id : null,
    };
  }
}

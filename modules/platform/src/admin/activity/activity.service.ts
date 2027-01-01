import { Injectable } from '@nestjs/common';
import type { ActivityFilter, ActivityPage } from '@ops/contracts';
import { ActivityRepository } from './activity.repository.js';

const PAGE_SIZE = 25;

@Injectable()
export class ActivityService {
  constructor(private readonly activity: ActivityRepository) {}

  async page(filter: ActivityFilter): Promise<ActivityPage> {
    // One extra entry tells us whether there are more.
    const found = await this.activity.list(filter, PAGE_SIZE + 1);
    const entries = found.slice(0, PAGE_SIZE);
    return {
      entries,
      next: found.length > PAGE_SIZE ? entries.at(-1)!.id : null,
    };
  }
}

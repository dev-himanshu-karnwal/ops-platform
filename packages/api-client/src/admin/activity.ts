'use client';

import { type ActivityFilter, activityPageSchema } from '@ops/contracts';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { request } from '../request.js';

/** The activity log, newest first, one page at a time. */
export const useActivity = (filter: Omit<ActivityFilter, 'before'> = {}) =>
  useInfiniteQuery({
    queryKey: ['admin', 'activity', filter],
    queryFn: async ({ pageParam }) => {
      const query = new URLSearchParams();
      for (const [key, value] of Object.entries({
        ...filter,
        before: pageParam,
      })) {
        if (value) query.set(key, value);
      }
      return activityPageSchema.parse(
        await request(`/admin/activity?${query}`),
      );
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next,
    // Keeps the old entries on screen while a new filter loads
    placeholderData: keepPreviousData,
  });

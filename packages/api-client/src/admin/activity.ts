'use client';

import { type ActivityFilter, activityPageSchema } from '@ops/contracts';
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';
import { queryString } from '../query-string.js';
import { request } from '../request.js';
import { ACTIVITY_KEY } from './keys.js';

const load = async (filter: Partial<ActivityFilter>) =>
  activityPageSchema.parse(
    await request(`/admin/activity${queryString(filter)}`),
  );

/** The activity log, newest first, one page at a time. */
export const useActivity = (filter: Omit<Partial<ActivityFilter>, 'before'>) =>
  useInfiniteQuery({
    queryKey: [...ACTIVITY_KEY, 'log', filter],
    queryFn: ({ pageParam }) => load({ ...filter, before: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next,
    // Keeps the old entries on screen while a new filter loads
    placeholderData: keepPreviousData,
    // Entries never change, and both of these load every open page again.
    refetchOnWindowFocus: false,
    gcTime: 0,
  });

/** Only the newest entries. */
export const useRecentActivity = (limit: number) =>
  useQuery({
    queryKey: [...ACTIVITY_KEY, 'recent', limit],
    queryFn: async () => (await load({ limit })).entries,
  });

/** What admins did to one tenant. */
export const useTenantActivity = (tenantId: string) =>
  useActivity({ tenantId, limit: 10 });

'use client';

import { useNow } from '@/lib/store';

/** On its own, because it redraws every second. */
export const LocalTime = ({ timezone }: { timezone: string }) =>
  new Date(useNow()).toLocaleString('en-IN', {
    timeZone: timezone,
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

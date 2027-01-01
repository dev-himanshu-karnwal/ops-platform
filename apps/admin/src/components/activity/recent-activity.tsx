'use client';

import { useRecentActivity } from '@ops/api-client';
import Link from 'next/link';
import { Card, Empty } from '../ui';
import { ActivityList } from './activity-list';

const SHOWN = 8;

export function RecentActivity() {
  const { data: entries, error } = useRecentActivity(SHOWN);
  return (
    <Card
      title="Recent activity"
      action={
        <Link href="/activity" className="text-gold2 hover:underline">
          See all
        </Link>
      }
    >
      {entries ? (
        <ActivityList entries={entries} />
      ) : (
        <Empty>{error?.message ?? 'Loading...'}</Empty>
      )}
    </Card>
  );
}

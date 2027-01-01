'use client';

import { useActivity } from '@ops/api-client';
import Link from 'next/link';
import { Card, Empty } from '../ui';
import { ActivityList } from './activity-list';

const SHOWN = 8;

export function RecentActivity() {
  const { data, error } = useActivity();
  return (
    <Card
      title="Recent activity"
      action={
        <Link href="/activity" className="text-gold2 hover:underline">
          See all
        </Link>
      }
    >
      {data ? (
        <ActivityList entries={data.pages[0]!.entries.slice(0, SHOWN)} />
      ) : (
        <Empty>{error?.message ?? 'Loading...'}</Empty>
      )}
    </Card>
  );
}

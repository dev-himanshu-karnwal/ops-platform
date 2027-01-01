'use client';

import { useActivity, useAdmins } from '@ops/api-client';
import { ACTIVITY_TYPES, type ActivityType } from '@ops/contracts';
import { useState } from 'react';
import { ActivityList } from '@/components/activity/activity-list';
import { Button, Card, Empty, fieldClass, PageHeader } from '@/components/ui';
import { ACTIVITY_LABELS } from '@/lib/activity';
import { useDelayed } from '@/lib/use-delayed';

export default function ActivityPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<ActivityType | ''>('');
  const [adminId, setAdminId] = useState('');
  const admins = useAdmins();
  const activity = useActivity({
    search: useDelayed(search.trim()) || undefined,
    type: type || undefined,
    adminId: adminId || undefined,
  });
  const entries = activity.data?.pages.flatMap((page) => page.entries);

  return (
    <>
      <PageHeader
        title="Activity log"
        about="Everything admins do. Nobody can change or delete it."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="search"
          aria-label="Search activity"
          placeholder="Search by tenant, admin or email..."
          maxLength={100}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${fieldClass} min-w-0 flex-1 basis-56`}
        />
        <select
          aria-label="Type"
          value={type}
          onChange={(e) => setType(e.target.value as ActivityType | '')}
          className={fieldClass}
        >
          <option value="">Every type</option>
          {ACTIVITY_TYPES.map((id) => (
            <option key={id} value={id}>
              {ACTIVITY_LABELS[id]}
            </option>
          ))}
        </select>
        <select
          aria-label="Admin"
          value={adminId}
          onChange={(e) => setAdminId(e.target.value)}
          className={fieldClass}
        >
          <option value="">Everyone</option>
          {admins.data?.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.name}
            </option>
          ))}
        </select>
      </div>
      {activity.error && (
        <p role="alert" className="mb-4 text-danger">
          {activity.error.message}
        </p>
      )}
      <Card>
        {entries ? (
          <ActivityList entries={entries} />
        ) : (
          <Empty>{activity.error ? 'Nothing to show.' : 'Loading...'}</Empty>
        )}
      </Card>
      {activity.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button
            disabled={activity.isFetchingNextPage || activity.isPlaceholderData}
            onClick={() => activity.fetchNextPage()}
          >
            Show more
          </Button>
        </div>
      )}
    </>
  );
}

'use client';

import { useTenantActivity } from '@ops/api-client';
import { ActivityList } from '../activity/activity-list';
import { Button, Card, Empty } from '../ui';

/** Everything admins did to this tenant. */
export function HistoryCard({ tenantId }: { tenantId: string }) {
  const history = useTenantActivity(tenantId);
  const entries = history.data?.pages.flatMap((page) => page.entries);
  return (
    <Card title="History">
      {entries ? (
        <ActivityList entries={entries} showTenant={false} />
      ) : (
        <Empty>{history.error?.message ?? 'Loading...'}</Empty>
      )}
      {history.hasNextPage && (
        <div className="flex justify-center border-t border-line p-3">
          <Button
            disabled={history.isFetchingNextPage}
            onClick={() => history.fetchNextPage()}
          >
            Show more
          </Button>
        </div>
      )}
    </Card>
  );
}

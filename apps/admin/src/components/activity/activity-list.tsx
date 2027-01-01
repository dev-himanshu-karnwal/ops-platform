import type { ActivityEntry } from '@ops/contracts';
import { changesIn, describe, whoDid } from '@/lib/activity';
import { iconFor } from '@/lib/activity-icons';
import { formatTime, timeAgo } from '@/lib/format';
import { Empty } from '../ui';

export function ActivityList({
  entries,
  showTenant = true,
}: {
  entries: ActivityEntry[];
  showTenant?: boolean;
}) {
  if (!entries.length) return <Empty>No activity found.</Empty>;
  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) => {
        const Icon = iconFor(entry.action);
        const at = entry.at.getTime();
        return (
          <li key={entry.id} className="flex gap-3 px-4 py-3">
            <Icon size={16} aria-hidden className="mt-0.5 shrink-0 text-gold" />
            <div className="min-w-0 flex-1">
              <p className="break-words">{describe(entry)}</p>
              {changesIn(entry).map(([before, after]) => (
                <p key={before} className="mt-0.5 text-xs text-ink2">
                  <s className="text-ink3">{before}</s> → {after}
                </p>
              ))}
              <p className="mt-0.5 text-xs break-words text-ink3">
                {[whoDid(entry), showTenant && entry.tenant?.name, entry.ip]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <time
              dateTime={entry.at.toISOString()}
              title={formatTime(at)}
              className="shrink-0 text-xs text-ink3"
            >
              {timeAgo(at)}
            </time>
          </li>
        );
      })}
    </ul>
  );
}

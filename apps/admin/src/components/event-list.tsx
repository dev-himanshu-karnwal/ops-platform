import {
  Building2,
  KeyRound,
  LifeBuoy,
  LogIn,
  ToggleRight,
} from 'lucide-react';
import Link from 'next/link';
import type { ActivityEvent } from '@/lib/data';
import { formatTime, timeAgo } from '@/lib/format';
import { useStore } from '@/lib/store';
import { Empty } from './ui';

const ICONS = {
  company: Building2,
  module: ToggleRight,
  support: LifeBuoy,
  admin: KeyRound,
  login: LogIn,
};

export function EventList({
  events,
  showCompany = true,
}: {
  events: ActivityEvent[];
  showCompany?: boolean;
}) {
  const { companies } = useStore();
  if (!events.length) return <Empty>No activity found.</Empty>;
  return (
    <ul className="divide-y divide-line">
      {events.map((e) => {
        const Icon = ICONS[e.type];
        const company = companies.find((c) => c.slug === e.slug);
        return (
          <li key={e.id} className="flex gap-3 px-4 py-3">
            <Icon size={16} aria-hidden className="mt-0.5 shrink-0 text-gold" />
            <div className="min-w-0 flex-1">
              <p className="break-words">{e.text}</p>
              {e.change && (
                <p className="mt-0.5 text-xs text-ink2">
                  <s className="text-ink3">{e.change[0]}</s> → {e.change[1]}
                </p>
              )}
              <p className="mt-0.5 text-xs text-ink3">
                {e.admin}
                {showCompany && company && (
                  <>
                    {' · '}
                    <Link
                      href={`/companies/${company.slug}`}
                      className="text-ink2 hover:text-gold2"
                    >
                      {company.name}
                    </Link>
                  </>
                )}
              </p>
            </div>
            <time
              title={formatTime(e.at)}
              className="shrink-0 text-xs text-ink3"
            >
              {timeAgo(e.at)}
            </time>
          </li>
        );
      })}
    </ul>
  );
}

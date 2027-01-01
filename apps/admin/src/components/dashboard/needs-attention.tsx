'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useNow, useStore } from '@/lib/store';
import { Card, Empty } from '../ui';

/** On its own, because it redraws every second. */
export function NeedsAttention() {
  const { tenants, support } = useStore();
  const now = useNow();
  const open = support.filter((s) => s.endsAt > now);
  return (
    <Card title="Needs attention (dummy data)">
      {open.length ? (
        <ul className="divide-y divide-line">
          {open.map((s) => (
            <li key={s.id}>
              <Link
                href="/support"
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-hover"
              >
                <span className="min-w-0 flex-1">
                  {s.admin} is viewing{' '}
                  {tenants.find((t) => t.slug === s.slug)?.name}
                  <span className="block text-xs text-ink3">{s.reason}</span>
                </span>
                <ChevronRight size={16} aria-hidden className="text-ink3" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Nothing needs you right now.</Empty>
      )}
    </Card>
  );
}

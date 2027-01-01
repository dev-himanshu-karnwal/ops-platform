'use client';

import { useState } from 'react';
import { EventList } from '@/components/event-list';
import { Button, Card, fieldClass, PageHeader } from '@/components/ui';
import { EVENT_TYPES } from '@/lib/data';
import { useStore } from '@/lib/store';

const PAGE = 25;

export default function ActivityPage() {
  const { events, companies } = useStore();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [admin, setAdmin] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const text = search.trim().toLowerCase();
  const names = new Map(companies.map((c) => [c.slug, c.name]));
  const found = events.filter(
    (e) =>
      (!type || e.type === type) &&
      (!admin || e.admin === admin) &&
      `${e.text} ${names.get(e.slug ?? '') ?? ''}`.toLowerCase().includes(text),
  );

  return (
    <>
      <PageHeader
        title="Activity log"
        about="Everything super admins do. Nobody can change or delete it."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="search"
          aria-label="Search activity"
          placeholder="Search by company or action..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${fieldClass} min-w-0 flex-1 basis-56`}
        />
        <select
          aria-label="Type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={fieldClass}
        >
          <option value="">Every type</option>
          {Object.entries(EVENT_TYPES).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Super admin"
          value={admin}
          onChange={(e) => setAdmin(e.target.value)}
          className={fieldClass}
        >
          <option value="">Everyone</option>
          {[...new Set(events.map((e) => e.admin))].sort().map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <Card>
        <EventList events={found.slice(0, limit)} />
      </Card>
      <div className="mt-4 flex items-center justify-center gap-3 text-ink2">
        Showing {Math.min(limit, found.length)} of {found.length}
        {limit < found.length && (
          <Button onClick={() => setLimit(limit + PAGE)}>Show more</Button>
        )}
      </div>
    </>
  );
}

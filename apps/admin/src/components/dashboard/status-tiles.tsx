import type { TenantCounts } from '@ops/contracts';
import Link from 'next/link';

const TILES = [
  { status: 'active', label: 'Active tenants' },
  { status: 'suspended', label: 'Suspended' },
] as const;

export const StatusTiles = ({ counts }: { counts?: TenantCounts }) => (
  <div className="mb-4 grid grid-cols-2 gap-4">
    {TILES.map(({ status, label }) => (
      <Link
        key={status}
        href={`/tenants?status=${status}`}
        className="rounded-xl border border-line bg-panel p-4 transition-colors hover:border-gold/60"
      >
        <p className="text-ink2">{label}</p>
        <p className="mt-1 font-display text-3xl font-bold">
          {counts?.[status].toLocaleString('en-IN') ?? '–'}
        </p>
      </Link>
    ))}
  </div>
);

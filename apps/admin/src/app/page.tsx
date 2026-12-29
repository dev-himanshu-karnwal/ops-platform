'use client';

import { useHealth } from '@ops/api-client';
import { Card } from '@ops/ui';

export default function AdminPage() {
  const { data, error } = useHealth();
  const show = (value?: string) => error?.message ?? value ?? 'Loading...';
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">Admin app (test page)</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card title="API">{show(data?.status)}</Card>
        <Card title="Database">{show(data?.database)}</Card>
        <Card title="Redis">{show(data?.redis)}</Card>
      </div>
    </main>
  );
}

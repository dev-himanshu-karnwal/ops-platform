'use client';

import { useHealth, useTestJob } from '@ops/api-client';
import { Button, Card } from '@ops/ui';
import Image from 'next/image';
import icon from './icon.svg';

export default function HomePage() {
  const { data, error } = useHealth();
  const job = useTestJob();
  const show = (status?: string) => error?.message ?? status ?? 'Loading...';
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 flex items-center gap-3 text-2xl font-semibold">
        <Image src={icon} alt="DCT" className="h-10 w-auto" />
        Web app (test page)
      </h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card title="API">{show(data?.status)}</Card>
        <Card title="Database">{show(data?.database)}</Card>
        <Card title="Redis">{show(data?.redis)}</Card>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <Button onClick={() => job.mutate()} disabled={job.isPending}>
          Send test job
        </Button>
        <span className="text-sm text-slate-600">
          {job.error?.message ?? (job.data && `Queued job ${job.data.jobId}`)}
        </span>
      </div>
    </main>
  );
}

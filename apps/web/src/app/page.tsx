'use client';

import { usePing, useTestJob } from '@ops/api-client';
import { MODULES, type ModuleName } from '@ops/contracts';
import { Button, Card } from '@ops/ui';
import Image from 'next/image';
import icon from './icon.svg';

function ModuleCard({ name }: { name: ModuleName }) {
  const { data, error } = usePing(name);
  return (
    <Card title={name}>
      {error ? error.message : (data?.message ?? 'Loading...')}
    </Card>
  );
}

export default function HomePage() {
  const job = useTestJob();
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 flex items-center gap-3 text-2xl font-semibold">
        <Image src={icon} alt="DCT" className="h-10 w-auto" />
        Web app (test page)
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {MODULES.map((name) => (
          <ModuleCard key={name} name={name} />
        ))}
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

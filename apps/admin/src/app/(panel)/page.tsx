'use client';

import { useTenantCounts } from '@ops/api-client';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { RecentActivity } from '@/components/activity/recent-activity';
import { ModulesInUse } from '@/components/dashboard/modules-in-use';
import { NeedsAttention } from '@/components/dashboard/needs-attention';
import { StatusTiles } from '@/components/dashboard/status-tiles';
import { buttonClass, PageHeader } from '@/components/ui';

export default function DashboardPage() {
  const { data: counts, error } = useTenantCounts();
  return (
    <>
      <PageHeader
        title="Dashboard"
        about="What's happening across every tenant."
      >
        <Link href="/tenants/new" className={buttonClass('primary')}>
          <Plus size={16} aria-hidden /> New tenant
        </Link>
      </PageHeader>
      {error && (
        <p role="alert" className="mb-4 text-danger">
          {error.message}
        </p>
      )}
      <StatusTiles counts={counts} />
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <RecentActivity />
        <div className="grid gap-4">
          <NeedsAttention />
          <ModulesInUse counts={counts} />
        </div>
      </div>
    </>
  );
}

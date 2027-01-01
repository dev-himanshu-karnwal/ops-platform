'use client';

import { useTenants } from '@ops/api-client';
import { ArrowLeft, Ban, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { DetailsCard } from '@/components/tenants/details-card';
import { ModulesCard } from '@/components/tenants/modules-card';
import { ReactivateDialog } from '@/components/tenants/reactivate-dialog';
import { SuspendDialog } from '@/components/tenants/suspend-dialog';
import {
  Badge,
  Button,
  buttonClass,
  Card,
  Empty,
  PageHeader,
} from '@/components/ui';
import { statusOf } from '@/lib/tenant-status';

export default function TenantPage() {
  const { slug } = useParams<{ slug: string }>();
  const tenants = useTenants();
  // Chosen on click. Following the status instead would turn an open "Suspend"
  // into "Reactivate" when another admin is faster.
  const [dialog, setDialog] = useState<'suspend' | 'reactivate' | null>(null);
  const close = () => setDialog(null);

  if (!tenants.data) {
    return (
      <Card>
        <Empty>{tenants.error?.message ?? 'Loading...'}</Empty>
      </Card>
    );
  }
  const tenant = tenants.data.find((c) => c.slug === slug);
  if (!tenant) {
    return (
      <Card>
        <Empty>There is no tenant called &quot;{slug}&quot;.</Empty>
        <div className="pb-10 text-center">
          <Link href="/tenants" className={buttonClass()}>
            Back to tenants
          </Link>
        </div>
      </Card>
    );
  }

  const suspended = statusOf(tenant) === 'suspended';
  return (
    <>
      <Link
        href="/tenants"
        className="mb-3 inline-flex items-center gap-1.5 text-ink2 hover:text-gold2"
      >
        <ArrowLeft size={15} aria-hidden /> Tenants
      </Link>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {tenant.name} <Badge status={statusOf(tenant)} />
          </span>
        }
      >
        <Button
          variant={suspended ? 'primary' : 'danger'}
          icon={suspended ? RotateCcw : Ban}
          onClick={() => setDialog(suspended ? 'reactivate' : 'suspend')}
        >
          {suspended ? 'Reactivate' : 'Suspend'}
        </Button>
      </PageHeader>
      {suspended && (
        <p className="mb-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 break-words text-danger">
          Nobody in this tenant can log in. Reason: {tenant.suspendedReason}
        </p>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <DetailsCard tenant={tenant} />
        <ModulesCard tenant={tenant} />
      </div>
      {dialog === 'suspend' && (
        <SuspendDialog tenant={tenant} onClose={close} />
      )}
      {dialog === 'reactivate' && (
        <ReactivateDialog tenant={tenant} onClose={close} />
      )}
    </>
  );
}

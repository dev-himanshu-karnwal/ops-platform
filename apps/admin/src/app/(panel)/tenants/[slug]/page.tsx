'use client';

import { useTenant } from '@ops/api-client';
import { ArrowLeft, Ban, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { DetailsCard } from '@/components/tenants/details-card';
import { HistoryCard } from '@/components/tenants/history-card';
import { ModulesCard } from '@/components/tenants/modules-card';
import { ReactivateDialog } from '@/components/tenants/reactivate-dialog';
import { SuspendDialog } from '@/components/tenants/suspend-dialog';
import { SuspendedNotice } from '@/components/tenants/suspended-notice';
import { TenantFigures } from '@/components/tenants/tenant-figures';
import {
  Badge,
  Button,
  buttonClass,
  Card,
  Empty,
  PageHeader,
} from '@/components/ui';

export default function TenantPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: tenant, error } = useTenant(slug);
  // Chosen on click. Following the status instead would turn an open "Suspend"
  // into "Reactivate" when another admin is faster.
  const [dialog, setDialog] = useState<'suspend' | 'reactivate' | null>(null);
  const close = () => setDialog(null);

  if (!tenant) {
    return (
      <Card>
        <Empty>{error?.message ?? 'Loading...'}</Empty>
        {error && (
          <div className="pb-10 text-center">
            <Link href="/tenants" className={buttonClass()}>
              Back to tenants
            </Link>
          </div>
        )}
      </Card>
    );
  }

  const suspended = tenant.status === 'suspended';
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
            {tenant.name} <Badge status={tenant.status} />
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
      {suspended && <SuspendedNotice tenant={tenant} />}
      <TenantFigures tenant={tenant} />
      <div className="mb-4 grid items-start gap-4 lg:grid-cols-2">
        <DetailsCard tenant={tenant} />
        <ModulesCard tenant={tenant} />
      </div>
      <HistoryCard tenantId={tenant.id} />
      {dialog === 'suspend' && (
        <SuspendDialog tenant={tenant} onClose={close} />
      )}
      {dialog === 'reactivate' && (
        <ReactivateDialog tenant={tenant} onClose={close} />
      )}
    </>
  );
}

'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { OpenSupportDialog } from '@/components/open-support-dialog';
import {
  Button,
  Card,
  Dialog,
  Empty,
  fieldClass,
  PageHeader,
  Table,
} from '@/components/ui';
import { type DummyTenant, ME, MINUTE } from '@/lib/data';
import { formatTime, plural } from '@/lib/format';
import { useNow, useStore } from '@/lib/store';

export default function SupportPage() {
  const { support, tenants, endSupport } = useStore();
  const now = useNow();
  const [picking, setPicking] = useState(false);
  const [tenant, setTenant] = useState<DummyTenant | null>(null);
  const open = support.filter((s) => s.endsAt > now);
  const past = support.filter((s) => s.endsAt <= now);

  const nameOf = (slug: string) => (
    <span className="font-medium whitespace-nowrap">
      {tenants.find((c) => c.slug === slug)?.name}
    </span>
  );

  return (
    <>
      <PageHeader
        title="Support access"
        about="Read-only access to a tenant's data, for 1 hour and with a reason."
      >
        <Button variant="primary" icon={Plus} onClick={() => setPicking(true)}>
          Open access
        </Button>
      </PageHeader>
      <div className="grid gap-4">
        <Card title={`Open now (${open.length})`}>
          {open.length ? (
            <Table head={['Tenant', 'Admin', 'Reason', 'Time left', '']}>
              {open.map((s) => (
                <tr key={s.id}>
                  <td>{nameOf(s.slug)}</td>
                  <td className="whitespace-nowrap">{s.admin}</td>
                  <td className="min-w-52 text-ink2">{s.reason}</td>
                  <td className="whitespace-nowrap text-gold2">
                    {plural(Math.ceil((s.endsAt - now) / MINUTE), 'minute')}
                  </td>
                  <td className="text-right">
                    <Button onClick={() => endSupport(s)}>End now</Button>
                  </td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty>Nobody is viewing tenant data.</Empty>
          )}
        </Card>
        <Card title="Past access">
          <Table head={['Tenant', 'Admin', 'Reason', 'Opened', 'Lasted']}>
            {past.map((s) => (
              <tr key={s.id}>
                <td>{nameOf(s.slug)}</td>
                <td className="whitespace-nowrap">{s.admin}</td>
                <td className="min-w-52 text-ink2">{s.reason}</td>
                <td className="whitespace-nowrap text-ink2">
                  {formatTime(s.startedAt)}
                </td>
                <td className="whitespace-nowrap text-ink2">
                  {plural(
                    Math.max(1, Math.round((s.endsAt - s.startedAt) / MINUTE)),
                    'minute',
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
      {picking && (
        <Dialog title="Which tenant?" onClose={() => setPicking(false)}>
          <select
            autoFocus
            aria-label="Tenant"
            defaultValue=""
            onChange={(e) => {
              setTenant(tenants.find((c) => c.slug === e.target.value)!);
              setPicking(false);
            }}
            className={`${fieldClass} w-full`}
          >
            <option value="" disabled>
              Choose a tenant
            </option>
            {tenants
              // You already have access to these
              .filter(
                (c) => !open.some((s) => s.slug === c.slug && s.admin === ME),
              )
              .toSorted((a, b) => a.name.localeCompare(b.name))
              .map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
          </select>
        </Dialog>
      )}
      {tenant && (
        <OpenSupportDialog tenant={tenant} onClose={() => setTenant(null)} />
      )}
    </>
  );
}

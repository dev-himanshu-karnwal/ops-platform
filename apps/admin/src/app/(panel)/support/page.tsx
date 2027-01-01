'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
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
import { type Company, ME, MINUTE } from '@/lib/data';
import { formatTime, plural } from '@/lib/format';
import { useNow, useStore } from '@/lib/store';

export default function SupportPage() {
  const { support, companies, endSupport } = useStore();
  const now = useNow();
  const [picking, setPicking] = useState(false);
  const [company, setCompany] = useState<Company | null>(null);
  const open = support.filter((s) => s.endsAt > now);
  const past = support.filter((s) => s.endsAt <= now);

  const companyLink = (slug: string) => (
    <Link
      href={`/companies/${slug}`}
      className="font-medium whitespace-nowrap hover:text-gold2"
    >
      {companies.find((c) => c.slug === slug)?.name}
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Support access"
        about="Read-only access to a company's data, for 1 hour and with a reason."
      >
        <Button variant="primary" icon={Plus} onClick={() => setPicking(true)}>
          Open access
        </Button>
      </PageHeader>
      <div className="grid gap-4">
        <Card title={`Open now (${open.length})`}>
          {open.length ? (
            <Table head={['Company', 'Super admin', 'Reason', 'Time left', '']}>
              {open.map((s) => (
                <tr key={s.id}>
                  <td>{companyLink(s.slug)}</td>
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
            <Empty>Nobody is viewing company data.</Empty>
          )}
        </Card>
        <Card title="Past access">
          <Table
            head={['Company', 'Super admin', 'Reason', 'Opened', 'Lasted']}
          >
            {past.map((s) => (
              <tr key={s.id}>
                <td>{companyLink(s.slug)}</td>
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
        <Dialog title="Which company?" onClose={() => setPicking(false)}>
          <select
            autoFocus
            aria-label="Company"
            defaultValue=""
            onChange={(e) => {
              setCompany(companies.find((c) => c.slug === e.target.value)!);
              setPicking(false);
            }}
            className={`${fieldClass} w-full`}
          >
            <option value="" disabled>
              Choose a company
            </option>
            {companies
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
      {company && (
        <OpenSupportDialog company={company} onClose={() => setCompany(null)} />
      )}
    </>
  );
}

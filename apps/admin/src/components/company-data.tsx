'use client';

import { Lock } from 'lucide-react';
import { type Company, ME, peopleOf } from '@/lib/data';
import { useNow, useStore } from '@/lib/store';
import { Button, Card, Empty, Table } from './ui';

/** The company's own data: hidden until support access is open. */
export function CompanyData({
  company,
  onOpen,
}: {
  company: Company;
  onOpen: () => void;
}) {
  const { support } = useStore();
  const now = useNow();
  const allowed = support.some(
    (s) => s.slug === company.slug && s.admin === ME && s.endsAt > now,
  );
  if (!allowed) {
    return (
      <Card>
        <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <Lock size={28} strokeWidth={1.5} aria-hidden className="text-gold" />
          <h2 className="font-display text-lg font-semibold">
            This data is private
          </h2>
          <p className="max-w-md text-ink2">
            To help {company.name}, open read-only access for 1 hour. You need
            to give a reason, and the company sees it in its activity log.
          </p>
          <Button variant="primary" onClick={onOpen}>
            Open support access
          </Button>
        </div>
      </Card>
    );
  }
  const people = peopleOf(company);
  return (
    <Card
      title={`Members (showing ${people.length} of ${company.members}, read-only)`}
    >
      {people.length ? (
        <Table head={['Name', 'Role', 'Department', 'Location']}>
          {people.map((p, i) => (
            <tr key={i}>
              <td className="font-medium">{p.name}</td>
              <td>{p.role}</td>
              <td className="text-ink2">{p.department}</td>
              <td className="text-ink2">{p.location}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty>Nobody has joined yet.</Empty>
      )}
    </Card>
  );
}

'use client';

import { useAdmins } from '@ops/api-client';
import type { Admin } from '@ops/contracts';
import { useState } from 'react';
import { AdminTable } from '@/components/admins/admin-table';
import { DisableDialog } from '@/components/admins/disable-dialog';
import { EnableDialog } from '@/components/admins/enable-dialog';
import { Card, Empty, PageHeader } from '@/components/ui';

export default function AdminsPage() {
  const { data: admins, error } = useAdmins();
  const [disabling, setDisabling] = useState<Admin | null>(null);
  const [enabling, setEnabling] = useState<Admin | null>(null);

  return (
    <>
      <PageHeader
        title="Admins"
        about="People who run the platform. They are separate from a tenant's users."
      />
      {error && (
        <p role="alert" className="mb-4 text-danger">
          {error.message}
        </p>
      )}
      <Card>
        {admins ? (
          <AdminTable
            admins={admins}
            onDisable={setDisabling}
            onEnable={setEnabling}
          />
        ) : (
          <Empty>{error ? 'Nothing to show.' : 'Loading...'}</Empty>
        )}
      </Card>
      <p className="mt-4 text-ink3">
        To add an admin, run <code>pnpm admin:create</code> on the server.
      </p>
      {disabling && (
        <DisableDialog admin={disabling} onClose={() => setDisabling(null)} />
      )}
      {enabling && (
        <EnableDialog admin={enabling} onClose={() => setEnabling(null)} />
      )}
    </>
  );
}

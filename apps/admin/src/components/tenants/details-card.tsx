'use client';

import type { Tenant } from '@ops/contracts';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { formatDate } from '@/lib/format';
import { Button, Card } from '../ui';
import { EditDialog } from './edit-dialog';

export function DetailsCard({ tenant }: { tenant: Tenant }) {
  const [editing, setEditing] = useState(false);
  const details = [
    ['Address', `app.yourdomain.com/${tenant.slug}`],
    ['Timezone', tenant.timezone],
    ['Created', formatDate(tenant.createdAt.getTime())],
  ];
  return (
    <Card
      title="Details"
      action={
        <Button variant="ghost" icon={Pencil} onClick={() => setEditing(true)}>
          Edit
        </Button>
      }
    >
      <dl className="divide-y divide-line">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink2">{label}</dt>
            <dd className="min-w-0 text-right break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {editing && (
        <EditDialog tenant={tenant} onClose={() => setEditing(false)} />
      )}
    </Card>
  );
}

'use client';

import { useUpdateTenant } from '@ops/api-client';
import { type Tenant, updateTenantSchema } from '@ops/contracts';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, Dialog, Field, fieldClass } from '../ui';
import { TimezoneSelect } from './timezone-select';

export function EditDialog({
  tenant,
  onClose,
}: {
  tenant: Tenant;
  onClose: () => void;
}) {
  const update = useUpdateTenant(tenant.id);
  const [name, setName] = useState(tenant.name);
  const [timezone, setTimezone] = useState(tenant.timezone);
  const input = updateTenantSchema.safeParse({ name, timezone });
  const problem = input.error?.issues[0]?.message ?? update.error?.message;
  const same = name.trim() === tenant.name && timezone === tenant.timezone;

  const save = () => {
    if (!input.success) return;
    update.mutate(input.data, {
      onSuccess: () => {
        toast.success('Details saved');
        onClose();
      },
    });
  };

  return (
    <Dialog title="Edit details" onClose={onClose}>
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Field label="Name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Timezone">
          <TimezoneSelect value={timezone} onChange={setTimezone} />
        </Field>
        {problem && (
          <p role="alert" className="text-danger">
            {problem}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={same || !input.success || update.isPending}
          >
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

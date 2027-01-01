'use client';

import { useReactivateTenant } from '@ops/api-client';
import type { Tenant } from '@ops/contracts';
import { toast } from 'sonner';
import { ActionDialog } from '../action-dialog';

export function ReactivateDialog({
  tenant,
  onClose,
}: {
  tenant: Tenant;
  onClose: () => void;
}) {
  const reactivate = useReactivateTenant(tenant.id);
  return (
    <ActionDialog
      title={`Reactivate ${tenant.name}?`}
      action="Reactivate"
      onConfirm={async () => {
        await reactivate.mutateAsync(undefined);
        toast.success(`${tenant.name} is active again`);
      }}
      onClose={onClose}
    >
      Its members can log in again at once.
    </ActionDialog>
  );
}

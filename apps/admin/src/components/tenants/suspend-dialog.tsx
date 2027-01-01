'use client';

import { useSuspendTenant } from '@ops/api-client';
import type { Tenant } from '@ops/contracts';
import { toast } from 'sonner';
import { ActionDialog } from '../action-dialog';

export function SuspendDialog({
  tenant,
  onClose,
}: {
  tenant: Tenant;
  onClose: () => void;
}) {
  const suspend = useSuspendTenant(tenant.id);
  return (
    <ActionDialog
      title={`Suspend ${tenant.name}?`}
      action="Suspend"
      danger
      reason="Why are you suspending it?"
      onConfirm={async (reason) => {
        await suspend.mutateAsync({ reason });
        toast.success(`${tenant.name} suspended`);
      }}
      onClose={onClose}
    >
      Its members lose access at once. No data is deleted.
    </ActionDialog>
  );
}

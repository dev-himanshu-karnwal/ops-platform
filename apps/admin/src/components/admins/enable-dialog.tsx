'use client';

import { useEnableAdmin } from '@ops/api-client';
import type { Admin } from '@ops/contracts';
import { toast } from 'sonner';
import { ActionDialog } from '../action-dialog';

export function EnableDialog({
  admin,
  onClose,
}: {
  admin: Admin;
  onClose: () => void;
}) {
  const enable = useEnableAdmin(admin.id);
  return (
    <ActionDialog
      title={`Enable ${admin.name}?`}
      action="Enable"
      onConfirm={async () => {
        await enable.mutateAsync();
        toast.success(`${admin.name} is enabled`);
      }}
      onClose={onClose}
    >
      They can log in again with their old password.
    </ActionDialog>
  );
}

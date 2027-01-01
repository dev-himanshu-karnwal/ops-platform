import type { Tenant } from '@ops/contracts';
import { Ban } from 'lucide-react';
import { formatTime } from '@/lib/format';

export const SuspendedNotice = ({ tenant }: { tenant: Tenant }) => (
  <div className="mb-4 flex gap-3 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3">
    <Ban size={16} aria-hidden className="mt-0.5 shrink-0 text-danger" />
    <div className="min-w-0">
      <p className="font-medium break-words text-danger">
        Suspended: {tenant.suspendedReason}
      </p>
      <p className="mt-0.5 text-xs text-ink2">
        {tenant.suspendedAt && formatTime(tenant.suspendedAt.getTime())}
        {tenant.suspendedBy && ` by ${tenant.suspendedBy}`}. Nobody in this
        tenant can log in.
      </p>
    </div>
  </div>
);

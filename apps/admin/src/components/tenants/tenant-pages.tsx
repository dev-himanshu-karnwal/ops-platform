import { TENANT_PAGE_SIZE } from '@ops/contracts';
import { Button } from '../ui';

/** "26–50 of 80", with buttons to the page before and after. */
export function TenantPages({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const last = Math.max(1, Math.ceil(total / TENANT_PAGE_SIZE));
  if (last === 1 && page === 1) return null;
  const from = (page - 1) * TENANT_PAGE_SIZE + 1;
  const to = Math.min(page * TENANT_PAGE_SIZE, total);
  return (
    <div className="mt-4 flex items-center justify-center gap-3 text-ink2">
      <Button disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      {from <= to && `${from}–${to} of ${total.toLocaleString('en-IN')}`}
      <Button disabled={page >= last} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}

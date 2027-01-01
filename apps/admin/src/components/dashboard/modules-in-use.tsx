import { TENANT_MODULES, type TenantCounts } from '@ops/contracts';
import { plural } from '@/lib/format';
import { MODULES } from '@/lib/modules';
import { Card } from '../ui';

export const ModulesInUse = ({ counts }: { counts?: TenantCounts }) => (
  <Card title="Modules in use">
    <ul className="divide-y divide-line">
      {TENANT_MODULES.map((id) => (
        <li key={id} className="flex justify-between px-4 py-2.5">
          {MODULES[id].name}
          <span className="text-ink2">
            {counts ? plural(counts.byModule[id] ?? 0, 'tenant') : '–'}
          </span>
        </li>
      ))}
    </ul>
  </Card>
);

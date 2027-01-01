'use client';

import { useSetTenantModule } from '@ops/api-client';
import type { Tenant, TenantModule } from '@ops/contracts';
import { useState } from 'react';
import { toast } from 'sonner';
import { MODULES } from '@/lib/modules';
import { ActionDialog } from '../action-dialog';
import { ModuleSwitches } from '../module-switches';
import { Card } from '../ui';

export function ModulesCard({ tenant }: { tenant: Tenant }) {
  const setModule = useSetTenantModule(tenant.id);
  const [turningOff, setTurningOff] = useState<TenantModule | null>(null);

  const set = async (module: TenantModule, on: boolean) => {
    await setModule.mutateAsync({ module, on });
    toast.success(`${MODULES[module].name} turned ${on ? 'on' : 'off'}`);
  };

  return (
    <Card title="Modules">
      <ModuleSwitches
        on={tenant.modules}
        disabled={setModule.isPending}
        onToggle={(module) =>
          // Turning off takes something away from people, so ask first.
          tenant.modules.includes(module)
            ? setTurningOff(module)
            : set(module, true).catch((err: Error) => toast.error(err.message))
        }
      />
      {turningOff && (
        <ActionDialog
          title={`Turn off ${MODULES[turningOff].name}?`}
          action="Turn off"
          danger
          onConfirm={() => set(turningOff, false)}
          onClose={() => setTurningOff(null)}
        >
          {tenant.name} loses these pages at once. The data is kept, and comes
          back if you turn it on again.
        </ActionDialog>
      )}
    </Card>
  );
}

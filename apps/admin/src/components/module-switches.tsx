import { TENANT_MODULES, type TenantModule } from '@ops/contracts';
import { MODULES } from '@/lib/modules';

export const ModuleSwitches = ({
  on,
  disabled = false,
  onToggle,
}: {
  on: TenantModule[];
  disabled?: boolean;
  onToggle: (id: TenantModule) => void;
}) => (
  <ul className="divide-y divide-line">
    {TENANT_MODULES.map((id) => {
      const checked = on.includes(id);
      return (
        <li key={id} className="flex items-center gap-4 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{MODULES[id].name}</p>
            <p className="text-xs text-ink3">{MODULES[id].about}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={MODULES[id].name}
            disabled={disabled}
            onClick={() => onToggle(id)}
            className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors disabled:opacity-60 ${checked ? 'bg-primary' : 'bg-ink3/50'}`}
          >
            <span
              className={`block size-5 rounded-full bg-black transition-transform ${checked ? 'translate-x-5' : ''}`}
            />
          </button>
        </li>
      );
    })}
  </ul>
);

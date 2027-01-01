'use client';

import { useCreateTenant } from '@ops/api-client';
import {
  type TenantModule,
  createTenantSchema,
  TIMEZONES,
} from '@ops/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { TimezoneSelect } from '@/components/tenants/timezone-select';
import { ModuleSwitches } from '@/components/module-switches';
import { Button, Card, Field, fieldClass, PageHeader } from '@/components/ui';
import { toSlug } from '@/lib/format';

export default function NewTenantPage() {
  const create = useCreateTenant();
  const router = useRouter();
  const [name, setName] = useState('');
  const [typedSlug, setTypedSlug] = useState<string | null>(null);
  const [timezone, setTimezone] = useState<string>(TIMEZONES[0]);
  const [modules, setModules] = useState<TenantModule[]>(['hrms']);
  const [tried, setTried] = useState(false);

  const slug = typedSlug ?? toSlug(name);
  const input = createTenantSchema.safeParse({
    name,
    slug,
    timezone,
    modules,
  });
  const show = (field: 'name' | 'slug') =>
    tried && input.error?.issues.find((i) => i.path[0] === field)?.message;

  const submit = () => {
    setTried(true);
    if (!input.success) return;
    create.mutate(input.data, {
      onSuccess: () => {
        toast.success(`${input.data.name} created`);
        router.push(`/tenants/${slug}`);
      },
    });
  };

  return (
    <form
      noValidate
      className="mx-auto max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <PageHeader
        title="New tenant"
        about="You can invite its Owner once tenant login is built."
      />
      <div className="grid gap-4">
        <Card title="Tenant">
          <div className="grid gap-4 p-4">
            <Field label="Name" error={show('name')}>
              <input
                autoFocus
                value={name}
                maxLength={100}
                aria-invalid={!!show('name')}
                onChange={(e) => setName(e.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field
              label="Slug"
              error={show('slug')}
              hint={`Their address: app.yourdomain.com/${slug || '...'}. It can't be changed later.`}
            >
              <input
                value={slug}
                maxLength={50}
                aria-invalid={!!show('slug')}
                onChange={(e) => setTypedSlug(e.target.value.toLowerCase())}
                className={fieldClass}
              />
            </Field>
            <Field label="Timezone">
              <TimezoneSelect value={timezone} onChange={setTimezone} />
            </Field>
          </div>
        </Card>
        <Card title="Modules">
          <ModuleSwitches
            on={modules}
            onToggle={(id) =>
              setModules(
                modules.includes(id)
                  ? modules.filter((m) => m !== id)
                  : [...modules, id],
              )
            }
          />
        </Card>
        {create.error && (
          <p role="alert" className="text-right text-danger">
            {create.error.message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => router.push('/tenants')}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={create.isPending || create.isSuccess}
          >
            Create tenant
          </Button>
        </div>
      </div>
    </form>
  );
}

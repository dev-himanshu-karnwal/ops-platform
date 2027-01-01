'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ModuleSwitches } from '@/components/module-switches';
import { Button, Card, Field, fieldClass, PageHeader } from '@/components/ui';
import { INVITATION_DAYS, type ModuleId, TIMEZONES } from '@/lib/data';
import { isEmail } from '@/lib/format';
import { useStore } from '@/lib/store';

// Addresses of our own pages
const RESERVED = ['new', 'login', 'admin', 'api', 'settings'];

const toSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export default function NewCompanyPage() {
  const { companies, createCompany } = useStore();
  const router = useRouter();
  const [name, setName] = useState('');
  const [typedSlug, setTypedSlug] = useState<string | null>(null);
  const [timezone, setTimezone] = useState(TIMEZONES[0]!);
  const [modules, setModules] = useState<ModuleId[]>(['hrms']);
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [tried, setTried] = useState(false);

  const slug = typedSlug ?? toSlug(name);
  const errors: Record<
    'name' | 'slug' | 'ownerName' | 'ownerEmail',
    string | false
  > = {
    name: !name.trim() && 'Enter the company name.',
    slug: !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
      ? 'Use small letters, numbers and single dashes.'
      : RESERVED.includes(slug) || companies.some((c) => c.slug === slug)
        ? 'This address is already taken.'
        : false,
    ownerName: !ownerName.trim() && "Enter the Owner's name.",
    ownerEmail: !isEmail(ownerEmail.trim()) && 'Enter a valid email address.',
  };
  const show = (key: keyof typeof errors) => tried && errors[key];

  return (
    <form
      noValidate
      className="mx-auto max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (Object.values(errors).some(Boolean)) return;
        createCompany({
          name: name.trim(),
          slug,
          timezone,
          modules,
          ownerName: ownerName.trim(),
          ownerEmail: ownerEmail.trim().toLowerCase(),
        });
        router.push(`/companies/${slug}`);
      }}
    >
      <PageHeader
        title="New company"
        about="The Owner gets an invitation and sets up the rest."
      />
      <div className="grid gap-4">
        <Card title="Company">
          <div className="grid gap-4 p-4">
            <Field label="Name" error={show('name')}>
              <input
                autoFocus
                value={name}
                aria-invalid={!!show('name')}
                onChange={(e) => setName(e.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field
              label="Short name"
              error={show('slug')}
              hint={`Their address: app.yourdomain.com/${slug || '...'}. It can't be changed later.`}
            >
              <input
                value={slug}
                aria-invalid={!!show('slug')}
                onChange={(e) => setTypedSlug(e.target.value.toLowerCase())}
                className={fieldClass}
              />
            </Field>
            <Field label="Timezone">
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className={fieldClass}
              >
                {TIMEZONES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
          </div>
        </Card>
        <Card title="First Owner">
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            <Field label="Name" error={show('ownerName')}>
              <input
                value={ownerName}
                aria-invalid={!!show('ownerName')}
                onChange={(e) => setOwnerName(e.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field
              label="Email"
              error={show('ownerEmail')}
              hint={`The invitation works for ${INVITATION_DAYS} days.`}
            >
              <input
                type="email"
                value={ownerEmail}
                aria-invalid={!!show('ownerEmail')}
                onChange={(e) => setOwnerEmail(e.target.value)}
                className={fieldClass}
              />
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
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => router.push('/companies')}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Create and invite
          </Button>
        </div>
      </div>
    </form>
  );
}

'use client';

import { Eye } from 'lucide-react';
import Link from 'next/link';
import { ME, MINUTE } from '@/lib/data';
import { plural } from '@/lib/format';
import { useNow, useStore } from '@/lib/store';
import { Button } from './ui';

/** Stays on every page while you can see a company's data. */
export function SupportBanner() {
  const { support, companies, endSupport } = useStore();
  const now = useNow();
  return support
    .filter((s) => s.admin === ME && s.endsAt > now)
    .map((s) => (
      <div
        key={s.id}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-gold/40 bg-gold/15 px-4 py-2 text-gold2 md:px-8"
      >
        <Eye size={16} aria-hidden />
        <p className="min-w-0 flex-1 basis-60">
          You can view{' '}
          <Link
            href={`/companies/${s.slug}?tab=data`}
            className="font-medium underline underline-offset-2"
          >
            {companies.find((c) => c.slug === s.slug)?.name}
          </Link>{' '}
          for {plural(Math.ceil((s.endsAt - now) / MINUTE), 'more minute')}.
        </p>
        <Button onClick={() => endSupport(s)}>End now</Button>
      </div>
    ));
}

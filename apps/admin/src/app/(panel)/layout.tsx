'use client';

import {
  Building2,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  ScrollText,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Logo } from '@/components/logo';
import { SupportBanner } from '@/components/support-banner';
import { ThemeToggle } from '@/components/theme-toggle';

const MAIN = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/companies', label: 'Companies', icon: Building2 },
  { href: '/support', label: 'Support access', icon: LifeBuoy },
  { href: '/activity', label: 'Activity log', icon: ScrollText },
  { href: '/admins', label: 'Super admins', icon: ShieldCheck },
];
const PERSONAL = [
  { href: '/account', label: 'My account', icon: UserRound },
  { href: '/login', label: 'Log out', icon: LogOut },
];

export default function PanelLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const link = ({ href, label, icon: Icon }: (typeof MAIN)[number]) => {
    const current = href === '/' ? path === '/' : path.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={current ? 'page' : undefined}
        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 whitespace-nowrap transition-colors ${current ? 'bg-gold/20 text-gold2' : 'text-ink2 hover:bg-hover hover:text-ink'}`}
      >
        <Icon size={17} aria-hidden />
        {label}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col border-line bg-panel max-md:border-b md:sticky md:top-0 md:h-screen md:w-60 md:border-r">
        <div className="flex items-center justify-between p-4 md:pb-5">
          <Logo />
          <span
            title="Dummy data only. Refresh the page to start again."
            className="rounded-full border border-line px-2 py-0.5 text-xs text-ink3"
          >
            Prototype
          </span>
        </div>
        <nav
          aria-label="Main"
          className="flex flex-1 gap-1 overflow-x-auto px-2 pb-2 md:flex-col"
        >
          {MAIN.map(link)}
          <div className="flex gap-1 md:mt-auto md:flex-col">
            <ThemeToggle />
            {PERSONAL.map(link)}
          </div>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <SupportBanner />
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

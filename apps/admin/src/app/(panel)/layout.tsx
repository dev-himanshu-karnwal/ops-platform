'use client';

import { isLoggedOut, useLogout, useMe } from '@ops/api-client';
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
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { toast } from 'sonner';
import { Logo } from '@/components/logo';
import { SupportBanner } from '@/components/support-banner';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui';

const MAIN = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tenants', label: 'Tenants', icon: Building2 },
  { href: '/support', label: 'Support access', icon: LifeBuoy },
  { href: '/activity', label: 'Activity log', icon: ScrollText },
  { href: '/admins', label: 'Admins', icon: ShieldCheck },
];
const ACCOUNT = { href: '/account', label: 'My account', icon: UserRound };

export default function PanelLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const me = useMe();
  const logout = useLogout();

  const loggedOut = isLoggedOut(me.error);
  useEffect(() => {
    if (loggedOut) router.replace('/login');
  }, [loggedOut, router]);
  // The API checks every call too. This only avoids showing an empty panel.
  if (loggedOut || me.isPending) return null;
  if (!me.data) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
        <p role="alert">{me.error.message}</p>
        <Button onClick={() => me.refetch()}>Try again</Button>
      </main>
    );
  }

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
            title="Support access and the dashboard's Needs attention card are dummy data, which starts again when you refresh."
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
            {link(ACCOUNT)}
            <button
              type="button"
              disabled={logout.isPending}
              onClick={() =>
                logout.mutate(undefined, {
                  onSuccess: () => window.location.replace('/login'),
                  onError: (error) => toast.error(error.message),
                })
              }
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 whitespace-nowrap text-ink2 transition-colors hover:bg-hover hover:text-ink"
            >
              <LogOut size={17} aria-hidden />
              Log out
            </button>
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

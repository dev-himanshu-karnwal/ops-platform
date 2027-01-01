'use client';

import { Moon, Sun } from 'lucide-react';
import { toggleTheme, useTheme } from '@/lib/theme';

export function ThemeToggle() {
  const light = useTheme() === 'light';
  const Icon = light ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 whitespace-nowrap text-ink2 transition-colors hover:bg-hover hover:text-ink"
    >
      <Icon size={17} aria-hidden />
      {light ? 'Dark mode' : 'Light mode'}
    </button>
  );
}

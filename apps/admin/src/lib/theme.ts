import { useSyncExternalStore } from 'react';
import { THEME_KEY } from './theme-script';

const CHANGED = 'themechange';

const current = () =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
};

/** Dark unless the person chose light in this browser. */
export const useTheme = () =>
  useSyncExternalStore(subscribe, current, () => 'dark' as const);

export function toggleTheme(): void {
  const next = current() === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGED));
}

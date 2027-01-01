import { useState } from 'react';

export function load<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(`db-studio:${key}`);
    return saved === null ? fallback : JSON.parse(saved);
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(`db-studio:${key}`, JSON.stringify(value));
  } catch {
    // Storage is full: remembering the layout is a convenience, so carry on.
  }
}

export const remove = (key: string) =>
  localStorage.removeItem(`db-studio:${key}`);

/** Like useState, but remembered in this browser. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState(() => load(key, initial));
  const set = (next: T) => {
    setValue(next);
    save(key, next);
  };
  return [value, set] as const;
}

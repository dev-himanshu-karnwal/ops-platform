import { DAY, HOUR, MINUTE } from './data';

export const formatDate = (at: number) =>
  new Date(at).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export const formatTime = (at: number) =>
  new Date(at).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export function timeAgo(at: number): string {
  const ms = Date.now() - at;
  if (ms < MINUTE) return 'just now';
  if (ms < HOUR) return `${Math.floor(ms / MINUTE)} min ago`;
  if (ms < DAY) return `${Math.floor(ms / HOUR)} h ago`;
  const days = Math.floor(ms / DAY);
  return days === 1
    ? 'yesterday'
    : days < 30
      ? `${days} days ago`
      : formatDate(at);
}

export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;

export const isEmail = (text: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

/** "Acme & Sons" becomes "acme-sons". */
export const toSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 50)
    .replace(/^-|-$/g, '');

import type { Cell } from './types';

export const MIN_WIDTH = 56;
const CHARACTER = 7.3; // one 12px monospace character
const PADDING = 24;

/** Column width in pixels that shows the longest text, up to `max`. */
export function fitWidth(texts: Cell[], max: number): number {
  const longest = texts.reduce((n, t) => Math.max(n, t?.length ?? 4), 0);
  const width = Math.ceil(longest * CHARACTER) + PADDING;
  return Math.min(max, Math.max(MIN_WIDTH, width));
}

import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { assertLocalDatabase } from './src/server/local';

export default function config(phase: string): NextConfig {
  // Fail at startup, not on the first query.
  if (phase === PHASE_DEVELOPMENT_SERVER) assertLocalDatabase();
  return { devIndicators: false };
}

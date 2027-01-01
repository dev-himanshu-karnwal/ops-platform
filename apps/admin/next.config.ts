import { loadEnvFile } from '@ops/config';
import type { NextConfig } from 'next';

loadEnvFile();
const apiUrl = process.env.API_URL ?? 'http://localhost:4000';

const config: NextConfig = {
  devIndicators: false, // It covers the menu
  // Same-origin API calls. The destination is fixed at build time.
  rewrites: async () => [
    { source: '/api/:path*', destination: `${apiUrl}/api/:path*` },
  ],
};

export default config;

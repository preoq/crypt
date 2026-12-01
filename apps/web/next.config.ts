import type { NextConfig } from 'next';

const config: NextConfig = {
  // Workspace packages export TypeScript source, so Next compiles them.
  transpilePackages: ['@crypt/contract', '@crypt/config', '@crypt/tokens', '@crypt/ui', '@crypt/graph'],
  poweredByHeader: false,
};

export default config;

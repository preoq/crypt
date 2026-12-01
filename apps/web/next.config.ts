import type { NextConfig } from 'next';

const config: NextConfig = {
  // The contract package exports TypeScript source, so Next compiles it.
  transpilePackages: ['@crypt/contract'],
  poweredByHeader: false,
};

export default config;

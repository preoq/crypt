import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// Default (no incremental cache) is fine for Phase 0; there is no cached data yet, and
// CLAUDE.md forbids adding KV/R2/D1 caches without a PRD change.
export default {
  ...defineCloudflareConfig(),
  // `pnpm build` runs OpenNext, which would otherwise call the `build` script again.
  buildCommand: 'pnpm run build:next',
};

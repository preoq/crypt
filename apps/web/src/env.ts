import { loadWebEnv } from '@crypt/config/env';

// Literal process.env.NEXT_PUBLIC_* reads so Next can inline the values into the bundle.
export const env = loadWebEnv({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
});

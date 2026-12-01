import { z } from 'zod';

const opt = z.string().min(1).optional();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  API_URL: z.url(),
  WEB_ORIGIN: z.url(),
  COOKIE_DOMAIN: opt,
  GOOGLE_CLIENT_ID: opt,
  GOOGLE_CLIENT_SECRET: opt,
  X_CLIENT_ID: opt,
  X_CLIENT_SECRET: opt,
});

export type Env = z.infer<typeof envSchema>;

/** Used outside production so `pnpm dev` works without a .env file. Production has no defaults. */
export const DEV_DEFAULTS = {
  DATABASE_URL: 'postgres://postgres:postgres@localhost:5432/crypt',
  BETTER_AUTH_SECRET: 'dev-only-placeholder-secret-not-for-production',
  API_URL: 'http://localhost:4000',
  WEB_ORIGIN: 'http://localhost:3000',
};

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  // Drop empty strings (a copied .env.example has them) and fill dev defaults outside production.
  const set = Object.fromEntries(Object.entries(source).filter(([, v]) => v));
  const input = source.NODE_ENV === 'production' ? set : { ...DEV_DEFAULTS, ...set };
  const result = envSchema.safeParse(input);
  if (!result.success) {
    // Names only, never values.
    throw new Error(`Invalid environment: ${[...new Set(result.error.issues.map((i) => i.path.join('.')))].join(', ')}`);
  }
  return result.data;
}

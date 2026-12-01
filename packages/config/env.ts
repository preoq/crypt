import { z } from 'zod';

/**
 * Validated environment for each runtime. Each runtime gets its own schema so a secret that
 * does not belong somewhere (for example DATABASE_URL_APP in the worker) is never parsed there.
 * Outside production, the database URLs and local origins fall back to the docker-compose
 * defaults so `pnpm dev` works without a .env file. Production has no defaults.
 */

type Source = Record<string, string | undefined>;

const opt = z.string().min(1).optional();
const optUrl = z.url().optional();

const nodeEnv = z.enum(['development', 'test', 'production']).default('development');

const searchAndModelKeys = {
  CRYPT_CLOUD_API_KEY: opt,
  EXA_API_KEY: opt,
  TAVILY_API_KEY: opt,
  BRAVE_API_KEY: opt,
};

const observabilityKeys = {
  LANGFUSE_PUBLIC_KEY: opt,
  LANGFUSE_SECRET_KEY: opt,
  LANGFUSE_HOST: optUrl,
  SENTRY_DSN: optUrl,
  OTEL_EXPORTER_OTLP_ENDPOINT: optUrl,
};

export const webEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_POSTHOG_KEY: opt,
});

export const apiEnvSchema = z.object({
  NODE_ENV: nodeEnv,
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL_APP: z.string().min(1),
  DATABASE_URL_AI: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BYOK_MASTER_KEY: opt,
  API_URL: z.url(),
  WEB_ORIGIN: z.url(),
  COOKIE_DOMAIN: opt,
  GOOGLE_CLIENT_ID: opt,
  GOOGLE_CLIENT_SECRET: opt,
  X_CLIENT_ID: opt,
  X_CLIENT_SECRET: opt,
  PADDLE_API_KEY: opt,
  PADDLE_WEBHOOK_SECRET: opt,
  RESEND_API_KEY: opt,
  ...searchAndModelKeys,
  ...observabilityKeys,
});

// The worker never gets DATABASE_URL_APP and never parses it.
export const workerEnvSchema = z.object({
  NODE_ENV: nodeEnv,
  DATABASE_URL_AI: z.string().min(1),
  R2_ACCOUNT_ID: opt,
  R2_ACCESS_KEY_ID: opt,
  R2_SECRET_ACCESS_KEY: opt,
  R2_BUCKET: opt,
  ...searchAndModelKeys,
  ...observabilityKeys,
});

export const appDbEnvSchema = z.object({ DATABASE_URL_APP: z.string().min(1) });
export const aiDbEnvSchema = z.object({ DATABASE_URL_AI: z.string().min(1) });
export const migratorEnvSchema = z.object({ DATABASE_URL_MIGRATOR: z.string().min(1) });

export type WebEnv = z.infer<typeof webEnvSchema>;
export type ApiEnv = z.infer<typeof apiEnvSchema>;
export type WorkerEnv = z.infer<typeof workerEnvSchema>;

const DEV_DEFAULTS: Source = {
  DATABASE_URL_APP: 'postgres://crypt_app:crypt_app@localhost:5432/crypt',
  DATABASE_URL_AI: 'postgres://crypt_ai:crypt_ai@localhost:5432/crypt',
  DATABASE_URL_MIGRATOR: 'postgres://postgres:postgres@localhost:5432/crypt',
  // Local-only placeholder so sign-in works out of the box. Never used in production.
  BETTER_AUTH_SECRET: 'dev-only-placeholder-secret-not-for-production',
  API_URL: 'http://localhost:4000',
  WEB_ORIGIN: 'http://localhost:3000',
  NEXT_PUBLIC_API_URL: 'http://localhost:4000',
};

/** Drops empty strings (a copied .env.example has them) and, outside production, adds dev defaults. */
function withDefaults(source: Source, keys: readonly string[]): Source {
  const out: Source = {};
  for (const [k, v] of Object.entries(source)) if (v !== undefined && v !== '') out[k] = v;
  if (out.NODE_ENV !== 'production') {
    for (const k of keys) if (out[k] === undefined && DEV_DEFAULTS[k] !== undefined) out[k] = DEV_DEFAULTS[k];
  }
  return out;
}

function parse<T extends z.ZodObject>(schema: T, source: Source): z.infer<T> {
  const keys = Object.keys(schema.shape);
  const result = schema.safeParse(withDefaults(source, keys));
  if (!result.success) {
    // Names of the bad variables only, never their values.
    const names = [...new Set(result.error.issues.map((i) => i.path.join('.')))].join(', ');
    throw new Error(`Invalid environment: ${names}`);
  }
  return result.data;
}

/** Pass explicit literal reads of process.env.NEXT_PUBLIC_* so Next can inline them. */
export const loadWebEnv = (source: Source): WebEnv => parse(webEnvSchema, source);
export const loadApiEnv = (source: Source = process.env): ApiEnv => parse(apiEnvSchema, source);
export const loadWorkerEnv = (source: Source = process.env): WorkerEnv =>
  parse(workerEnvSchema, source);
export const loadAppDbUrl = (source: Source = process.env): string =>
  parse(appDbEnvSchema, source).DATABASE_URL_APP;
export const loadAiDbUrl = (source: Source = process.env): string =>
  parse(aiDbEnvSchema, source).DATABASE_URL_AI;
export const loadMigratorDbUrl = (source: Source = process.env): string =>
  parse(migratorEnvSchema, source).DATABASE_URL_MIGRATOR;

import { appDb, authAccount, authSession, authUser, authVerification } from '@crypt/db/app';
import type { ApiEnv } from '@crypt/config/env';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';

/** Social providers are wired but only enabled when their client ID and secret are set. */
export function enabledProviders(env: Pick<ApiEnv, 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET' | 'X_CLIENT_ID' | 'X_CLIENT_SECRET'>) {
  return {
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
      : {}),
    ...(env.X_CLIENT_ID && env.X_CLIENT_SECRET
      ? { twitter: { clientId: env.X_CLIENT_ID, clientSecret: env.X_CLIENT_SECRET } }
      : {}),
  };
}

export function createAuth(env: ApiEnv) {
  const isProd = env.NODE_ENV === 'production';
  return betterAuth({
    baseURL: env.API_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.WEB_ORIGIN],
    database: drizzleAdapter(appDb.db, {
      provider: 'pg',
      schema: {
        user: authUser,
        session: authSession,
        account: authAccount,
        verification: authVerification,
      },
    }),
    emailAndPassword: { enabled: true },
    socialProviders: enabledProviders(env),
    advanced: {
      cookiePrefix: 'crypt',
      useSecureCookies: isProd,
      // In production web is app.<domain> and api is api.<domain>; a parent-domain cookie
      // (COOKIE_DOMAIN=<domain>) lets both see the session. In dev, localhost ports share cookies.
      crossSubDomainCookies: env.COOKIE_DOMAIN
        ? { enabled: true, domain: env.COOKIE_DOMAIN }
        : { enabled: false },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import type { Db } from '../../core/db';
import type { Env } from '../../core/env';
import { authAccount, authSession, authUser, authVerification } from './auth.schema';

/** Better Auth is mounted here, so its endpoints are /v1/auth/*. The web client must use the same path. */
export const AUTH_BASE_PATH = '/v1/auth';

/** Resolves the signed-in user's id from request headers (Better Auth in production, a fake in tests). */
export type SessionResolver = (headers: Headers) => Promise<{ userId: string } | null>;

/** Social providers are wired but only enabled when their client ID and secret are set. */
export function enabledProviders(env: Pick<Env, 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET' | 'X_CLIENT_ID' | 'X_CLIENT_SECRET'>) {
  return {
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
      : {}),
    ...(env.X_CLIENT_ID && env.X_CLIENT_SECRET
      ? { twitter: { clientId: env.X_CLIENT_ID, clientSecret: env.X_CLIENT_SECRET } }
      : {}),
  };
}

export function createAuth(env: Env, db: Db) {
  return betterAuth({
    baseURL: env.API_URL,
    basePath: AUTH_BASE_PATH,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.WEB_ORIGIN],
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { user: authUser, session: authSession, account: authAccount, verification: authVerification },
    }),
    emailAndPassword: { enabled: true },
    socialProviders: enabledProviders(env),
    advanced: {
      cookiePrefix: 'crypt',
      useSecureCookies: env.NODE_ENV === 'production',
      // In production web is app.<domain> and api is api.<domain>; a parent-domain cookie
      // (COOKIE_DOMAIN=<domain>) lets both see the session. In dev, localhost ports share cookies.
      crossSubDomainCookies: env.COOKIE_DOMAIN ? { enabled: true, domain: env.COOKIE_DOMAIN } : { enabled: false },
    },
  });
}

export function sessionResolver(auth: ReturnType<typeof createAuth>): SessionResolver {
  return async (headers) => {
    const session = await auth.api.getSession({ headers });
    return session ? { userId: session.user.id } : null;
  };
}

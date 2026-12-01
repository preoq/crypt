import { meRoute, UnauthorizedError } from '@crypt/contract';
import type { OpenAPIHono } from '@hono/zod-openapi';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

/** Resolves the signed-in user from request headers (Better Auth in production, a fake in tests). */
export type SessionResolver = (headers: Headers) => Promise<SessionUser | null>;

export function registerMeRoute(app: OpenAPIHono, getUser: SessionResolver) {
  app.openapi(meRoute, async (c) => {
    const user = await getUser(c.req.raw.headers);
    if (!user) throw new UnauthorizedError('Not signed in');
    return c.json({ id: user.id, name: user.name, email: user.email }, 200);
  });
}

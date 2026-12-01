import { meRoute } from '@crypt/contract';
import type { OpenAPIHono } from '@hono/zod-openapi';
import { NotFoundError, UnauthorizedError } from '../../core/errors';
import type { SessionResolver } from '../auth/auth';
import type { UserRepository } from './me.repository';

export function meRoutes(app: OpenAPIHono, deps: { session: SessionResolver; users: UserRepository }) {
  app.openapi(meRoute, async (c) => {
    const session = await deps.session(c.req.raw.headers);
    if (!session) throw new UnauthorizedError('Not signed in');
    const user = await deps.users.findById(session.userId);
    if (!user) throw new NotFoundError('Not found');
    return c.json(user, 200);
  });
}

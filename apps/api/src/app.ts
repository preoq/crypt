import { buildOpenApiDocument } from '@crypt/contract';
import { OpenAPIHono } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';
import { errorHandler, ValidationError } from './core/errors';
import { AUTH_BASE_PATH, type SessionResolver } from './features/auth/auth';
import { healthRoutes } from './features/health/health.routes';
import type { UserRepository } from './features/me/me.repository';
import { meRoutes } from './features/me/me.routes';

/** Everything the app needs from outside. server.ts wires real ones; tests wire fakes. */
export interface AppDeps {
  webOrigin: string;
  session: SessionResolver;
  users: UserRepository;
  /** Better Auth's request handler. Omitted in unit tests. */
  authHandler?: (request: Request) => Promise<Response>;
  /** Serve /openapi.json and the Scalar UI at /docs. Off in production. */
  docs?: boolean;
}

export function createApp({ webOrigin, session, users, authHandler, docs = false }: AppDeps) {
  const app = new OpenAPIHono({
    defaultHook: (result) => {
      if (!result.success) throw new ValidationError('Invalid request');
    },
  });

  // web lives on a different origin, so cookies need credentialed CORS with an exact origin.
  app.use('*', cors({ origin: webOrigin, credentials: true, allowHeaders: ['Content-Type', 'Authorization'], maxAge: 600 }));
  app.onError(errorHandler);

  if (authHandler) app.on(['GET', 'POST'], `${AUTH_BASE_PATH}/*`, (c) => authHandler(c.req.raw));
  if (docs) {
    app.get('/openapi.json', (c) => c.json(buildOpenApiDocument()));
    app.get('/docs', Scalar({ url: '/openapi.json', pageTitle: 'Crypt API' }));
  }

  healthRoutes(app);
  meRoutes(app, { session, users });
  return app;
}

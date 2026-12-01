import { buildOpenApiDocument, ValidationError } from '@crypt/contract';
import { Scalar } from '@scalar/hono-api-reference';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { errorHandler } from './middleware/error';
import { registerHealthRoute } from './routes/health';
import { registerMeRoute, type SessionResolver } from './routes/me';

export interface AppDeps {
  webOrigin: string;
  getUser: SessionResolver;
  /** Better Auth request handler, mounted at /api/auth/*. Omitted in unit tests. */
  authHandler?: (request: Request) => Promise<Response>;
  /** Serve /openapi.json and the Scalar UI at /docs. Off in production. */
  docs?: boolean;
}

export function createApp({ webOrigin, getUser, authHandler, docs = false }: AppDeps) {
  const app = new OpenAPIHono({
    defaultHook: (result) => {
      if (!result.success) throw new ValidationError('Invalid request');
    },
  });

  // web lives on a different origin, so cookies need credentialed CORS with an exact origin.
  app.use(
    '*',
    cors({
      origin: webOrigin,
      credentials: true,
      allowHeaders: ['Content-Type', 'Authorization'],
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      maxAge: 600,
    }),
  );
  app.onError(errorHandler);

  if (authHandler) app.on(['GET', 'POST'], '/api/auth/*', (c) => authHandler(c.req.raw));

  if (docs) {
    app.get('/openapi.json', (c) => c.json(buildOpenApiDocument()));
    app.get('/docs', Scalar({ url: '/openapi.json', pageTitle: 'Crypt API' }));
  }

  registerHealthRoute(app);
  registerMeRoute(app, getUser);
  return app;
}

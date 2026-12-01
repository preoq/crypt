import { serve } from '@hono/node-server';
import { createApp } from './app';
import { createDb } from './core/db';
import { loadEnv } from './core/env';
import { createAuth, sessionResolver } from './features/auth/auth';
import { createUserRepository } from './features/me/me.repository';

// Composition root: the only place real dependencies are constructed and wired together.
const env = loadEnv();
const { db, close } = createDb(env.DATABASE_URL);
const auth = createAuth(env, db);

const app = createApp({
  webOrigin: env.WEB_ORIGIN,
  docs: env.NODE_ENV !== 'production',
  authHandler: (request) => auth.handler(request),
  session: sessionResolver(auth),
  users: createUserRepository(db),
});

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(JSON.stringify({ event: 'api_listening', port: info.port }));
});

const shutdown = async () => {
  server.close();
  await close();
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

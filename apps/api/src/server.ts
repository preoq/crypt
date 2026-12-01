import { loadApiEnv } from '@crypt/config/env';
import { serve } from '@hono/node-server';
import { startOtel } from './adapters/otel';
import { createApp } from './app';
import { createAuth } from './auth';
import { createMastra } from './mastra';

const env = loadApiEnv();
const stopOtel = await startOtel(env.OTEL_EXPORTER_OTLP_ENDPOINT);

const auth = createAuth(env);
const { storage } = createMastra(env);
await storage.init(); // creates Mastra's tables in the agent schema

const app = createApp({
  webOrigin: env.WEB_ORIGIN,
  docs: env.NODE_ENV !== 'production',
  authHandler: (request) => auth.handler(request),
  getUser: async (headers) => {
    const session = await auth.api.getSession({ headers });
    return session ? { id: session.user.id, name: session.user.name, email: session.user.email } : null;
  },
});

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(JSON.stringify({ event: 'api_listening', port: info.port }));
});

const shutdown = async () => {
  server.close();
  await stopOtel();
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

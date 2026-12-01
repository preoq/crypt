import { healthRoute } from '@crypt/contract';
import type { OpenAPIHono } from '@hono/zod-openapi';

export function registerHealthRoute(app: OpenAPIHono) {
  app.openapi(healthRoute, (c) => c.json({ status: 'ok' as const }, 200));
}

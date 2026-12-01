import { OpenAPIHono } from '@hono/zod-openapi';
import { healthRoute } from './health';
import { meRoute } from './me';

export const routes = [healthRoute, meRoute] as const;

/** Builds the OpenAPI document from the route definitions. Handlers are placeholders; only the schemas matter. */
export function buildOpenApiDocument() {
  const app = new OpenAPIHono();
  app.openAPIRegistry.registerComponent('securitySchemes', 'cookieAuth', {
    type: 'apiKey',
    in: 'cookie',
    name: 'crypt.session_token',
  });
  for (const route of routes) app.openapi(route, (c) => c.json({}) as never);
  return app.getOpenAPI31Document({
    openapi: '3.1.0',
    info: { title: 'Crypt API', version: '0.0.0' },
  });
}

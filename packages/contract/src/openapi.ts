import { OpenAPIHono } from '@hono/zod-openapi';
import {
  askRoute,
  createCryptRoute,
  deleteCryptRoute,
  getCryptRoute,
  listCryptsRoute,
  listRecentRoute,
  lookupRoute,
  searchBooksRoute,
  updateCryptRoute,
} from './crypt';
import { getCryptGraphRoute } from './graph';
import { healthRoute } from './health';
import { meRoute, saveAiChoiceRoute, testKeyRoute, updateMeRoute } from './me';
import { dismissLinkRoute, getNoteRoute, saveAnnotationRoute, updateNoteRoute } from './note';

/** Register every route here: the OpenAPI document, and so the typed client, is built from this list. */
const routes = [
  healthRoute,
  meRoute,
  updateMeRoute,
  saveAiChoiceRoute,
  testKeyRoute,
  searchBooksRoute,
  createCryptRoute,
  listCryptsRoute,
  getCryptRoute,
  listRecentRoute,
  updateCryptRoute,
  deleteCryptRoute,
  askRoute,
  lookupRoute,
  getCryptGraphRoute,
  getNoteRoute,
  updateNoteRoute,
  saveAnnotationRoute,
  dismissLinkRoute,
] as const;

/** Handlers are placeholders; only the schemas matter. */
export function buildOpenApiDocument() {
  const app = new OpenAPIHono();
  app.openAPIRegistry.registerComponent('securitySchemes', 'cookieAuth', {
    type: 'apiKey',
    in: 'cookie',
    name: 'crypt.session_token',
  });
  for (const route of routes) app.openapi(route, (c) => c.json({}) as never);
  return app.getOpenAPI31Document({ openapi: '3.1.0', info: { title: 'Crypt API', version: '0.0.0' } });
}

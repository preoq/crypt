import { createRoute, z } from '@hono/zod-openapi';
import { errorResponseSchema } from './errors';

export const meResponseSchema = z
  .object({ id: z.string(), name: z.string(), email: z.email() })
  .openapi('MeResponse');

export const meRoute = createRoute({
  method: 'get',
  path: '/me',
  operationId: 'getMe',
  summary: 'The signed-in user',
  security: [{ cookieAuth: [] }],
  responses: {
    200: {
      description: 'The signed-in user',
      content: { 'application/json': { schema: meResponseSchema } },
    },
    401: {
      description: 'Not signed in',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

import { createRoute, z } from '@hono/zod-openapi';
import { errorResponse } from './errors';

export const meResponseSchema = z
  .object({ id: z.string(), name: z.string(), email: z.email() })
  .openapi('MeResponse');

export const meRoute = createRoute({
  method: 'get',
  path: '/v1/me',
  operationId: 'getMe',
  summary: 'The signed-in user',
  security: [{ cookieAuth: [] }],
  responses: {
    200: { description: 'The signed-in user', content: { 'application/json': { schema: meResponseSchema } } },
    401: errorResponse('Not signed in'),
    404: errorResponse('The session points at a user that no longer exists'),
  },
});

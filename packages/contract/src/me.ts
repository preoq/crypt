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

export const updateMeBodySchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    /** Custom instructions: the only user field AI may read. */
    instructions: z.string().max(2000).optional(),
  })
  .openapi('UpdateMeBody');
export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;

export const updateMeRoute = createRoute({
  method: 'patch',
  path: '/v1/me',
  operationId: 'updateMe',
  summary: 'Save the name or custom instructions',
  security: [{ cookieAuth: [] }],
  request: { body: { required: true, content: { 'application/json': { schema: updateMeBodySchema } } } },
  responses: {
    200: { description: 'The updated user', content: { 'application/json': { schema: meResponseSchema } } },
    400: errorResponse('Invalid name or instructions'),
    401: errorResponse('Not signed in'),
  },
});

export const aiVendorSchema = z.enum(['anthropic', 'openai', 'gemini', 'opencode', 'deepseek']).openapi('AiVendor');
export type AiVendor = z.infer<typeof aiVendorSchema>;

const providerKeySchema = z.object({ vendor: aiVendorSchema, key: z.string().min(1).max(500) });

/** Crypt Cloud, or the user's own key for one vendor. The key is stored encrypted and never returned. */
export const aiChoiceSchema = z
  .discriminatedUnion('provider', [
    z.object({ provider: z.literal('cloud') }),
    providerKeySchema.extend({ provider: z.literal('own') }),
  ])
  .openapi('AiChoice');
export type AiChoice = z.infer<typeof aiChoiceSchema>;

export const saveAiChoiceRoute = createRoute({
  method: 'put',
  path: '/v1/me/ai',
  operationId: 'saveAiChoice',
  summary: 'Choose Crypt Cloud or an own key',
  security: [{ cookieAuth: [] }],
  request: { body: { required: true, content: { 'application/json': { schema: aiChoiceSchema } } } },
  responses: {
    204: { description: 'Saved' },
    400: errorResponse('Invalid choice'),
    401: errorResponse('Not signed in'),
  },
});

export const testKeyBodySchema = providerKeySchema.openapi('TestKeyBody');
export type TestKeyBody = z.infer<typeof testKeyBodySchema>;

export const testKeyResponseSchema = z
  .object({ valid: z.boolean(), model: z.string().nullable().describe('The model the key reaches, when valid') })
  .openapi('TestKeyResponse');
export type TestKeyResponse = z.infer<typeof testKeyResponseSchema>;

export const testKeyRoute = createRoute({
  method: 'post',
  path: '/v1/me/ai/test',
  operationId: 'testKey',
  summary: 'Check that a provider accepts a key, without saving it',
  security: [{ cookieAuth: [] }],
  request: { body: { required: true, content: { 'application/json': { schema: testKeyBodySchema } } } },
  responses: {
    200: { description: 'Whether the key works', content: { 'application/json': { schema: testKeyResponseSchema } } },
    400: errorResponse('Invalid body'),
    401: errorResponse('Not signed in'),
  },
});

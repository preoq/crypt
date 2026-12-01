import { z } from '@hono/zod-openapi';

export const errorCodeSchema = z.enum(['UNAUTHORIZED', 'NOT_FOUND', 'VALIDATION', 'INTERNAL']);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Every non-2xx response has this shape. Messages are safe to show; never stack traces or upstream bodies. */
export const errorResponseSchema = z
  .object({ error: z.object({ code: errorCodeSchema, message: z.string() }) })
  .openapi('ErrorResponse');

/** Shorthand for a documented error response. */
export const errorResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: errorResponseSchema } },
});

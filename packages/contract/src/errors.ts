import { z } from '@hono/zod-openapi';

export const errorCodeSchema = z.enum([
  'NOT_FOUND',
  'FORBIDDEN',
  'UNAUTHORIZED',
  'VALIDATION',
  'QUOTA_EXCEEDED',
  'UPSTREAM_FAILED',
  'INTERNAL',
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Every non-2xx response has this shape. Messages are safe to show; never stack traces or upstream bodies. */
export const errorResponseSchema = z
  .object({ error: z.object({ code: errorCodeSchema, message: z.string() }) })
  .openapi('ErrorResponse');

export const HTTP_STATUS = {
  NOT_FOUND: 404,
  FORBIDDEN: 403,
  UNAUTHORIZED: 401,
  VALIDATION: 400,
  QUOTA_EXCEEDED: 429,
  UPSTREAM_FAILED: 502,
  INTERNAL: 500,
} as const satisfies Record<ErrorCode, number>;

export abstract class AppError extends Error {
  abstract readonly code: ErrorCode;
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';
}
export class ForbiddenError extends AppError {
  readonly code = 'FORBIDDEN';
}
export class UnauthorizedError extends AppError {
  readonly code = 'UNAUTHORIZED';
}
export class ValidationError extends AppError {
  readonly code = 'VALIDATION';
}
export class QuotaExceededError extends AppError {
  readonly code = 'QUOTA_EXCEEDED';
}
export class UpstreamFailedError extends AppError {
  readonly code = 'UPSTREAM_FAILED';
}

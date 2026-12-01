import { AppError, HTTP_STATUS, type ErrorCode } from '@crypt/contract';
import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';

const SAFE_MESSAGES: Record<ErrorCode, string> = {
  NOT_FOUND: 'Not found',
  FORBIDDEN: 'Forbidden',
  UNAUTHORIZED: 'Not signed in',
  VALIDATION: 'Invalid request',
  QUOTA_EXCEEDED: 'Quota exceeded',
  UPSTREAM_FAILED: 'An upstream service failed',
  INTERNAL: 'Something went wrong',
};

function body(code: ErrorCode, message?: string) {
  return { error: { code, message: message ?? SAFE_MESSAGES[code] } };
}

/**
 * Maps typed AppErrors to HTTP codes. Never leaks stack traces or upstream error bodies:
 * unknown errors become a generic 500, and logs carry the error name only, never its message.
 */
export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) {
    // Validation messages are written by us and safe; upstream failure messages are not.
    const message = err.code === 'VALIDATION' || err.code === 'QUOTA_EXCEEDED' ? err.message : undefined;
    return c.json(body(err.code, message), HTTP_STATUS[err.code]);
  }
  if (err instanceof HTTPException) {
    const code: ErrorCode = err.status === 404 ? 'NOT_FOUND' : err.status === 401 ? 'UNAUTHORIZED' : err.status < 500 ? 'VALIDATION' : 'INTERNAL';
    return c.json(body(code), err.status);
  }
  console.error(JSON.stringify({ event: 'unhandled_error', name: err.name, path: c.req.path }));
  return c.json(body('INTERNAL'), 500);
};

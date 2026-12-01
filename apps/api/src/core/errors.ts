import type { ErrorCode } from '@crypt/contract';
import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';

/** Throw one of these from a route; the handler below turns it into the contract error shape. */
export abstract class AppError extends Error {
  abstract readonly code: ErrorCode;
  abstract readonly status: 400 | 401 | 404;
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
export class UnauthorizedError extends AppError {
  readonly code = 'UNAUTHORIZED';
  readonly status = 401;
}
export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';
  readonly status = 404;
}
export class ValidationError extends AppError {
  readonly code = 'VALIDATION';
  readonly status = 400;
}

/** AppError messages are written by us and safe to show. Anything else becomes a generic 500; logs carry the error name only. */
export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) return c.json({ error: { code: err.code, message: err.message } }, err.status);
  if (err instanceof HTTPException && err.status < 500) {
    const code: ErrorCode = err.status === 404 ? 'NOT_FOUND' : err.status === 401 ? 'UNAUTHORIZED' : 'VALIDATION';
    return c.json({ error: { code, message: err.message || 'Invalid request' } }, err.status);
  }
  console.error(JSON.stringify({ event: 'unhandled_error', name: err.name, path: c.req.path }));
  return c.json({ error: { code: 'INTERNAL' as const, message: 'Something went wrong' } }, 500);
};

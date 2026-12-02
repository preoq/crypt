import { createRoute, z } from '@hono/zod-openapi';
import { errorResponse } from './errors';

export const coverSchema = z
  .enum(['rust', 'ochre', 'navy', 'slate', 'plum', 'olive', 'orange', 'brown', 'cream'])
  .openapi('Cover');
export type Cover = z.infer<typeof coverSchema>;

/** A book match from search. v1 searches books only. */
export const bookSchema = z
  .object({ title: z.string(), author: z.string(), year: z.number().int(), cover: coverSchema })
  .openapi('Book');
export type Book = z.infer<typeof bookSchema>;

export const searchBooksResponseSchema = z.object({ books: z.array(bookSchema) }).openapi('SearchBooksResponse');

export const searchBooksRoute = createRoute({
  method: 'get',
  path: '/v1/books',
  operationId: 'searchBooks',
  summary: 'Search books by title',
  security: [{ cookieAuth: [] }],
  request: { query: z.object({ q: z.string().trim().min(1).max(200) }) },
  responses: {
    200: { description: 'Matching books', content: { 'application/json': { schema: searchBooksResponseSchema } } },
    400: errorResponse('Missing or too long query'),
    401: errorResponse('Not signed in'),
  },
});

export const cryptSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    author: z.string().nullable(),
    year: z.number().int().nullable(),
    kind: z.literal('book'),
    cover: coverSchema,
  })
  .openapi('Crypt');
export type Crypt = z.infer<typeof cryptSchema>;

/** A picked book, or only a typed title ("Use '<text>' as the title"); the API picks a cover when none is given. */
export const createCryptBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    author: z.string().nullable(),
    year: z.number().int().nullable(),
    cover: coverSchema.nullable(),
  })
  .openapi('CreateCryptBody');
export type CreateCryptBody = z.infer<typeof createCryptBodySchema>;

export const createCryptRoute = createRoute({
  method: 'post',
  path: '/v1/crypts',
  operationId: 'createCrypt',
  summary: 'Create a crypt',
  security: [{ cookieAuth: [] }],
  request: { body: { required: true, content: { 'application/json': { schema: createCryptBodySchema } } } },
  responses: {
    201: { description: 'The new crypt', content: { 'application/json': { schema: cryptSchema } } },
    400: errorResponse('Invalid crypt'),
    401: errorResponse('Not signed in'),
  },
});

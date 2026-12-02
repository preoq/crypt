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
    noteCount: z.number().int().min(0),
    done: z.boolean(),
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

const cryptParams = z.object({
  cryptId: z.string().openapi({ param: { name: 'cryptId', in: 'path' } }),
});

export const listCryptsResponseSchema = z.object({ crypts: z.array(cryptSchema) }).openapi('ListCryptsResponse');

export const listCryptsRoute = createRoute({
  method: 'get',
  path: '/v1/crypts',
  operationId: 'listCrypts',
  summary: "The signed-in user's crypts, with note counts",
  security: [{ cookieAuth: [] }],
  responses: {
    200: { description: 'All crypts', content: { 'application/json': { schema: listCryptsResponseSchema } } },
    401: errorResponse('Not signed in'),
  },
});

/** One crypt, with the counts the delete confirmation names. */
export const cryptDetailSchema = cryptSchema
  .extend({ wordCount: z.number().int().min(0), readingCount: z.number().int().min(0) })
  .openapi('CryptDetail');
export type CryptDetail = z.infer<typeof cryptDetailSchema>;

export const getCryptRoute = createRoute({
  method: 'get',
  path: '/v1/crypts/{cryptId}',
  operationId: 'getCrypt',
  summary: 'One crypt',
  security: [{ cookieAuth: [] }],
  request: { params: cryptParams },
  responses: {
    200: { description: 'The crypt', content: { 'application/json': { schema: cryptDetailSchema } } },
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
  },
});

/** A recent AI note: its title and first line. Private notes are never listed here. */
export const recentNoteSchema = z
  .object({ noteId: z.string(), title: z.string(), gloss: z.string() })
  .openapi('RecentNote');
export type RecentNote = z.infer<typeof recentNoteSchema>;

export const listRecentRoute = createRoute({
  method: 'get',
  path: '/v1/crypts/{cryptId}/recent',
  operationId: 'listRecentNotes',
  summary: 'The latest AI notes in a crypt',
  security: [{ cookieAuth: [] }],
  request: { params: cryptParams },
  responses: {
    200: {
      description: 'Newest first',
      content: { 'application/json': { schema: z.object({ notes: z.array(recentNoteSchema) }).openapi('RecentNotesResponse') } },
    },
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
  },
});

/** Rename, or mark as done. */
export const updateCryptBodySchema = z
  .object({ title: z.string().trim().min(1).max(200).optional(), done: z.boolean().optional() })
  .openapi('UpdateCryptBody');
export type UpdateCryptBody = z.infer<typeof updateCryptBodySchema>;

export const updateCryptRoute = createRoute({
  method: 'patch',
  path: '/v1/crypts/{cryptId}',
  operationId: 'updateCrypt',
  summary: 'Rename a crypt or mark it as done',
  security: [{ cookieAuth: [] }],
  request: {
    params: cryptParams,
    body: { required: true, content: { 'application/json': { schema: updateCryptBodySchema } } },
  },
  responses: {
    200: { description: 'The updated crypt', content: { 'application/json': { schema: cryptSchema } } },
    400: errorResponse('Invalid title'),
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
  },
});

export const deleteCryptRoute = createRoute({
  method: 'delete',
  path: '/v1/crypts/{cryptId}',
  operationId: 'deleteCrypt',
  summary: 'Delete a crypt with its notes, words and reading links',
  security: [{ cookieAuth: [] }],
  request: { params: cryptParams },
  responses: {
    204: { description: 'Deleted' },
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
  },
});

/** Where an answer's claim comes from: the cited work, a link to it, and the passage cited (for example "4:1–16"). */
export const sourceSchema = z.object({ url: z.url(), title: z.string(), span: z.string() }).openapi('Source');
export type Source = z.infer<typeof sourceSchema>;

export const aiNoteTypeSchema = z.enum(['WORD', 'PERSON', 'PLACE', 'IDEA']).openapi('AiNoteType');

/** A saved AI answer. It always cites a source: an answer without one is never saved (CLAUDE.md product rule 2). */
export const aiNoteSchema = z
  .object({
    id: z.string(),
    question: z.string(),
    title: z.string(),
    type: aiNoteTypeSchema,
    /** Markdown. */
    body: z.string(),
    sources: z.array(sourceSchema).min(1),
  })
  .openapi('AiNote');
export type AiNote = z.infer<typeof aiNoteSchema>;

/** An optional reading suggestion that comes with an answer; not saved unless the reader keeps it. */
export const readingSuggestionSchema = z
  .object({ title: z.string(), url: z.url(), line: z.string(), cover: coverSchema, initials: z.string() })
  .openapi('ReadingSuggestion');
export type ReadingSuggestion = z.infer<typeof readingSuggestionSchema>;

export const askBodySchema = z.object({ question: z.string().trim().min(1).max(500) }).openapi('AskBody');

/** A sourced answer, saved as a note; or "Couldn't verify this", which carries no answer text and saves nothing. */
export const askResultSchema = z
  .discriminatedUnion('kind', [
    z.object({
      kind: z.literal('answer'),
      note: aiNoteSchema,
      furtherReading: z.array(readingSuggestionSchema).max(2),
    }),
    z.strictObject({ kind: z.literal('unverified') }),
  ])
  .openapi('AskResult');
export type AskResult = z.infer<typeof askResultSchema>;

export const askErrorCodeSchema = z.enum(['model_error', 'limit_reached']).openapi('AskErrorCode');
export type AskErrorCode = z.infer<typeof askErrorCodeSchema>;

/** The model failed (502) or the month's asks are used up (429). The message is safe to show; nothing was saved. */
const askErrorResponseSchema = z
  .object({ error: z.object({ code: askErrorCodeSchema, message: z.string() }) })
  .openapi('AskErrorResponse');
const askErrorResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: askErrorResponseSchema } },
});

export const askRoute = createRoute({
  method: 'post',
  path: '/v1/crypts/{cryptId}/ask',
  operationId: 'askQuestion',
  summary: 'Ask about the book: a sourced answer saved as a note, or unverified',
  security: [{ cookieAuth: [] }],
  request: {
    params: cryptParams,
    body: { required: true, content: { 'application/json': { schema: askBodySchema } } },
  },
  responses: {
    200: { description: 'The answer, or unverified', content: { 'application/json': { schema: askResultSchema } } },
    400: errorResponse('Missing or too long question'),
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
    429: askErrorResponse('limit_reached: this month’s asks are used up'),
    502: askErrorResponse('model_error: the model did not answer'),
  },
});

/** A word saved to a crypt's vocabulary by a dictionary lookup. */
export const vocabEntrySchema = z
  .object({
    id: z.string(),
    cryptId: z.string(),
    headword: z.string(),
    partOfSpeech: z.string(),
    /** Respelled ("KWER-uh-lus"); null when the dictionary gives none. */
    pronunciation: z.string().nullable(),
    definition: z.string(),
    /** The dictionary the entry came from. */
    source: z.string(),
  })
  .openapi('VocabEntry');
export type VocabEntry = z.infer<typeof vocabEntrySchema>;

export const lookupBodySchema = z.object({ word: z.string().trim().min(1).max(100) }).openapi('LookupBody');

/**
 * A found word, saved to the crypt's vocabulary, with the crypt's word count after saving it (a word already saved
 * isn't counted again); or not found, which is a result and not an error, so a 404 keeps meaning "no such crypt".
 */
export const lookupResultSchema = z
  .discriminatedUnion('kind', [
    z.object({ kind: z.literal('entry'), entry: vocabEntrySchema, wordCount: z.number().int().min(1) }),
    z.strictObject({ kind: z.literal('not_found') }),
  ])
  .openapi('LookupResult');
export type LookupResult = z.infer<typeof lookupResultSchema>;

export const lookupRoute = createRoute({
  method: 'post',
  path: '/v1/crypts/{cryptId}/lookup',
  operationId: 'lookUpWord',
  summary: "Look up a word in the dictionary; a found word is saved to the crypt's vocabulary",
  security: [{ cookieAuth: [] }],
  request: {
    params: cryptParams,
    body: { required: true, content: { 'application/json': { schema: lookupBodySchema } } },
  },
  responses: {
    200: { description: 'The entry, or not found', content: { 'application/json': { schema: lookupResultSchema } } },
    400: errorResponse('Missing or too long word'),
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
  },
});

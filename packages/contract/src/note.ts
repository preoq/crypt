import { createRoute, z } from '@hono/zod-openapi';
import { aiNoteSchema } from './crypt';
import { errorResponse } from './errors';

const pathParam = (name: string) => z.string().openapi({ param: { name, in: 'path' } });
const noteParams = z.object({ cryptId: pathParam('cryptId'), noteId: pathParam('noteId') });

/** "My note": the reader's private annotation on an AI note. Never read by AI (CLAUDE.md product rule 1). */
export const annotationSchema = z.object({ id: z.string(), body: z.string() }).openapi('Annotation');
export type Annotation = z.infer<typeof annotationSchema>;

/** Why an auto link exists: the note at its other end, that note's crypt, and the link's stored one-line reason. */
export const linkWhySchema = z
  .object({ note: z.string(), crypt: z.string(), reason: z.string() })
  .openapi('LinkWhy');

const linkedBase = {
  /** The link's id, which dismissing it takes. */
  linkId: z.string(),
  title: z.string(),
  /** Grey text after the title, such as "(theme, also in Paradise Lost)". */
  context: z.string().nullable(),
  why: linkWhySchema.nullable(),
};

/** An entry in a note's Linked list: another note (opened at /crypts/{cryptId}/notes/{noteId}), or a theme. */
export const linkedItemSchema = z
  .discriminatedUnion('kind', [
    z.object({ kind: z.literal('note'), ...linkedBase, cryptId: z.string(), noteId: z.string() }),
    z.object({ kind: z.literal('theme'), ...linkedBase }),
  ])
  .openapi('LinkedItem');
export type LinkedItem = z.infer<typeof linkedItemSchema>;

/** S6: an AI note with its number in the crypt ("Note 03"), the reader's annotation and its Linked list. */
export const noteSchema = aiNoteSchema
  .extend({
    cryptId: z.string(),
    number: z.number().int().min(1),
    /** True once the reader has edited the AI text. */
    edited: z.boolean(),
    annotation: annotationSchema.nullable(),
    linked: z.array(linkedItemSchema),
  })
  .openapi('Note');
export type Note = z.infer<typeof noteSchema>;

const noteNotFound = errorResponse('No such AI note for this user (a private note is never returned here)');

export const getNoteRoute = createRoute({
  method: 'get',
  path: '/v1/crypts/{cryptId}/notes/{noteId}',
  operationId: 'getNote',
  summary: 'One AI note, with its annotation and Linked list',
  security: [{ cookieAuth: [] }],
  request: { params: noteParams },
  responses: {
    200: { description: 'The note', content: { 'application/json': { schema: noteSchema } } },
    401: errorResponse('Not signed in'),
    404: noteNotFound,
  },
});

/** The edited note: its title and markdown body. Saving marks the note edited. */
export const updateNoteBodySchema = z
  .object({ title: z.string().trim().min(1).max(200), body: z.string().max(20000) })
  .openapi('UpdateNoteBody');
export type UpdateNoteBody = z.infer<typeof updateNoteBodySchema>;

export const updateNoteRoute = createRoute({
  method: 'patch',
  path: '/v1/crypts/{cryptId}/notes/{noteId}',
  operationId: 'updateNote',
  summary: "Save the reader's edit of an AI note",
  security: [{ cookieAuth: [] }],
  request: {
    params: noteParams,
    body: { required: true, content: { 'application/json': { schema: updateNoteBodySchema } } },
  },
  responses: {
    200: { description: 'The note, marked edited', content: { 'application/json': { schema: noteSchema } } },
    400: errorResponse('Missing title, or too long'),
    401: errorResponse('Not signed in'),
    404: noteNotFound,
  },
});

export const saveAnnotationBodySchema = z.object({ body: z.string().max(5000) }).openapi('SaveAnnotationBody');

export const saveAnnotationRoute = createRoute({
  method: 'put',
  path: '/v1/crypts/{cryptId}/notes/{noteId}/annotation',
  operationId: 'saveAnnotation',
  summary: 'Save the private "My note" annotation on an AI note (never read by AI)',
  security: [{ cookieAuth: [] }],
  request: {
    params: noteParams,
    body: { required: true, content: { 'application/json': { schema: saveAnnotationBodySchema } } },
  },
  responses: {
    200: { description: 'The annotation', content: { 'application/json': { schema: annotationSchema } } },
    400: errorResponse('Annotation too long'),
    401: errorResponse('Not signed in'),
    404: noteNotFound,
  },
});

export const dismissLinkRoute = createRoute({
  method: 'post',
  path: '/v1/crypts/{cryptId}/notes/{noteId}/links/{linkId}/dismiss',
  operationId: 'dismissLink',
  summary: "Dismiss an auto link from a note's Linked list; it doesn't return",
  security: [{ cookieAuth: [] }],
  request: { params: noteParams.extend({ linkId: pathParam('linkId') }) },
  responses: {
    204: { description: 'Dismissed' },
    401: errorResponse('Not signed in'),
    404: errorResponse('No such note or link for this user'),
  },
});

import { createRoute, z } from '@hono/zod-openapi';
import { errorResponse } from './errors';

/** The crypt a node's note lives in, and the note: the graph opens /crypts/{cryptId}/notes/{noteId}. */
const noteRef = { cryptId: z.string(), noteId: z.string() };

/**
 * A node of a crypt's graph: one of the crypt's AI notes, a theme found in them, a note in another crypt they link
 * to, or a private note the reader linked with [[ ]]. A private node carries its title only: private text never
 * reaches this payload (CLAUDE.md product rule 1).
 */
export const graphNodeSchema = z
  .discriminatedUnion('kind', [
    z.object({ kind: z.literal('note'), id: z.string(), label: z.string(), firstLine: z.string(), ...noteRef }),
    z.object({ kind: z.literal('theme'), id: z.string(), label: z.string() }),
    z.object({ kind: z.literal('other'), id: z.string(), label: z.string(), firstLine: z.string(), ...noteRef }),
    z.strictObject({ kind: z.literal('private'), id: z.string(), label: z.string(), ...noteRef }),
  ])
  .openapi('GraphNode');
export type GraphNode = z.infer<typeof graphNodeSchema>;

/** A link between two nodes; the centre (the crypt itself) is referred to by the crypt's id. */
export const graphEdgeSchema = z.object({ from: z.string(), to: z.string() }).openapi('GraphEdge');
export type GraphEdge = z.infer<typeof graphEdgeSchema>;

/** S9: the crypt's title at the centre, its nodes and the links between them. */
export const cryptGraphSchema = z
  .object({ center: z.string(), nodes: z.array(graphNodeSchema), edges: z.array(graphEdgeSchema) })
  .openapi('CryptGraph');
export type CryptGraph = z.infer<typeof cryptGraphSchema>;

export const getCryptGraphRoute = createRoute({
  method: 'get',
  path: '/v1/crypts/{cryptId}/graph',
  operationId: 'getCryptGraph',
  summary: "A crypt's graph: its notes, themes, links to other crypts and linked private notes (titles only)",
  security: [{ cookieAuth: [] }],
  request: { params: z.object({ cryptId: z.string().openapi({ param: { name: 'cryptId', in: 'path' } }) }) },
  responses: {
    200: { description: 'The graph', content: { 'application/json': { schema: cryptGraphSchema } } },
    401: errorResponse('Not signed in'),
    404: errorResponse('No such crypt for this user'),
  },
});

import { describe, expect, it } from 'vitest';
import { askResultSchema, lookupResultSchema } from './crypt';
import { meResponseSchema } from './me';
import { graphNodeSchema } from './graph';
import { noteSchema } from './note';
import { buildOpenApiDocument } from './openapi';

describe('contract', () => {
  it('rejects a malformed me response', () => {
    expect(() => meResponseSchema.parse({ id: '1', name: 'A', email: 'not-an-email' })).toThrow();
  });

  it('keeps answer text out of an unverified result, and never lets an answer go without a source', () => {
    expect(() => askResultSchema.parse({ kind: 'unverified', body: 'A guess.' })).toThrow();
    const note = { id: 'n', question: 'q', title: 'T', type: 'IDEA', body: 'B.', sources: [] };
    expect(() => askResultSchema.parse({ kind: 'answer', note, furtherReading: [] })).toThrow();
  });

  it('keeps not-found a bare result, and never counts a found word as no words', () => {
    expect(() => lookupResultSchema.parse({ kind: 'not_found', entry: null })).toThrow();
    const entry = { id: 'v', cryptId: 'c', headword: 'w', partOfSpeech: 'noun', pronunciation: null, definition: 'D.', source: 'S' };
    expect(() => lookupResultSchema.parse({ kind: 'entry', entry, wordCount: 0 })).toThrow();
  });

  it('lets no private text into the graph: a private node is its title and ids only', () => {
    const ids = { id: 'p', label: 'Adam’s silence', cryptId: 'c', noteId: 'n' };
    expect(graphNodeSchema.parse({ kind: 'private', ...ids })).toEqual({ kind: 'private', ...ids });
    expect(() => graphNodeSchema.parse({ kind: 'private', ...ids, firstLine: 'Watch how Adam takes it.' })).toThrow();
    expect(() => graphNodeSchema.parse({ kind: 'private', ...ids, body: 'Watch how Adam takes it.' })).toThrow();
  });

  it('never lets a private note pass as an AI note: it has no question, type label or source', () => {
    const privateNote = { id: 'm1', cryptId: 'eoe', title: 'Adam’s silence', body: 'Watch how Adam takes it.' };
    expect(() => noteSchema.parse({ ...privateNote, number: 1, edited: false, annotation: null, linked: [] })).toThrow();
  });

  it('versions every path under /v1', () => {
    const paths = Object.keys(buildOpenApiDocument().paths ?? {}).sort();
    expect(paths).toEqual(['/v1/books', '/v1/crypts', '/v1/crypts/{cryptId}', '/v1/crypts/{cryptId}/ask', '/v1/crypts/{cryptId}/graph', '/v1/crypts/{cryptId}/lookup', '/v1/crypts/{cryptId}/notes/{noteId}', '/v1/crypts/{cryptId}/notes/{noteId}/annotation', '/v1/crypts/{cryptId}/notes/{noteId}/links/{linkId}/dismiss', '/v1/crypts/{cryptId}/recent', '/v1/health', '/v1/me', '/v1/me/ai', '/v1/me/ai/test']);
  });
});

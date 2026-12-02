import type { Book } from '@crypt/contract';

// Fake data for hooks marked // FAKE (see docs/INTEGRATION.md). Only *.api.ts files import this.

/** The fake book search filters these by title; "east of eden" returns the prototype's two hits. */
export const books: Book[] = [
  { title: 'East of Eden', author: 'John Steinbeck', year: 1952, cover: 'rust' },
  { title: 'Journal of a Novel: The East of Eden Letters', author: 'John Steinbeck', year: 1969, cover: 'olive' },
  { title: 'Dune', author: 'Frank Herbert', year: 1965, cover: 'ochre' },
  { title: 'Babylon Berlin', author: 'Volker Kutscher', year: 2008, cover: 'slate' },
  { title: 'The Grapes of Wrath', author: 'John Steinbeck', year: 1939, cover: 'brown' },
  { title: 'Frankenstein', author: 'Mary Shelley', year: 1818, cover: 'navy' },
  { title: 'Paradise Lost', author: 'John Milton', year: 1667, cover: 'plum' },
  { title: 'Middlemarch', author: 'George Eliot', year: 1871, cover: 'cream' },
  { title: 'Seven Pillars of Wisdom', author: 'T. E. Lawrence', year: 1926, cover: 'orange' },
];

/** The model a fake key test reports for a key that passes. */
export const testedKeyModel = 'Claude Sonnet';

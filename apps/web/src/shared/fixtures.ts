import type { AiNote, Book, Crypt, ReadingSuggestion, RecentNote, VocabEntry } from '@crypt/contract';

// Fake data for hooks marked // FAKE (see docs/INTEGRATION.md). Only *.api.ts files import this.

/** The latency a fake hook waits before answering, so loading states can be seen. */
export const fakeLatency = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

function cryptOf(id: string, title: string, noteCount: number, done: boolean): Crypt {
  const book = books.find((b) => b.title === title);
  if (!book) throw new Error(`No fixture book titled ${title}`);
  return { id, kind: 'book', ...book, noteCount, done };
}

/** The prototype's crypts, in sidebar order. */
export const crypts: Crypt[] = [
  cryptOf('eoe', 'East of Eden', 9, true),
  cryptOf('dune', 'Dune', 14, true),
  cryptOf('bb', 'Babylon Berlin', 9, false),
  cryptOf('gow', 'The Grapes of Wrath', 5, true),
  cryptOf('frank', 'Frankenstein', 11, true),
  cryptOf('pl', 'Paradise Lost', 8, false),
  cryptOf('mm', 'Middlemarch', 6, false),
  cryptOf('sp', 'Seven Pillars of Wisdom', 7, false),
];

/** Vocabulary words and further-reading links per crypt; any crypt not listed has none. */
export const cryptCounts: Record<string, { wordCount: number; readingCount: number }> = {
  eoe: { wordCount: 10, readingCount: 4 },
  dune: { wordCount: 6, readingCount: 0 },
  bb: { wordCount: 2, readingCount: 0 },
  frank: { wordCount: 2, readingCount: 0 },
  pl: { wordCount: 2, readingCount: 0 },
};

/** The fake dictionary: the prototype's vocabulary words. A lookup matches the headword, ignoring case. */
export const dictionary: Omit<VocabEntry, 'id' | 'cryptId'>[] = [
  { headword: 'querulous', partOfSpeech: 'adjective', pronunciation: 'KWER-uh-lus', definition: 'Complaining in a whining, peevish way.', source: 'Sample dictionary' },
  { headword: 'timshel', partOfSpeech: 'Hebrew', pronunciation: null, definition: '“Thou mayest”: a choice rather than a command.', source: 'Sample dictionary' },
  { headword: 'wanton', partOfSpeech: 'adjective', pronunciation: 'WON-tun', definition: 'Deliberate and unprovoked; or reckless and out of control.', source: 'Sample dictionary' },
  { headword: 'sinecure', partOfSpeech: 'noun', pronunciation: 'SY-nih-kyoor', definition: 'A job that pays well for very little work.', source: 'Sample dictionary' },
  { headword: 'aquiline', partOfSpeech: 'adjective', pronunciation: 'AK-wuh-line', definition: 'Like an eagle; of a nose, curved like a beak.', source: 'Sample dictionary' },
  { headword: 'peremptory', partOfSpeech: 'adjective', pronunciation: 'per-EMP-tuh-ree', definition: 'Expecting to be obeyed at once, with no room to refuse.', source: 'Sample dictionary' },
  { headword: 'apostasy', partOfSpeech: 'noun', pronunciation: 'uh-POS-tuh-see', definition: 'Giving up a religious or political belief.', source: 'Sample dictionary' },
  { headword: 'dissemble', partOfSpeech: 'verb', pronunciation: 'dih-SEM-bul', definition: 'To hide your real feelings or motives.', source: 'Sample dictionary' },
  { headword: 'ineffable', partOfSpeech: 'adjective', pronunciation: 'in-EF-uh-bul', definition: 'Too great or too strange to be put into words.', source: 'Sample dictionary' },
  { headword: 'chaff', partOfSpeech: 'noun', pronunciation: null, definition: 'Husks separated from grain; anything worthless.', source: 'Sample dictionary' },
  { headword: 'gom jabbar', partOfSpeech: 'noun', pronunciation: null, definition: 'A poisoned needle the Bene Gesserit use to test whether someone is fully human.', source: 'Sample dictionary' },
  { headword: 'sietch', partOfSpeech: 'noun', pronunciation: null, definition: 'A Fremen community living in caves.', source: 'Sample dictionary' },
  { headword: 'kanly', partOfSpeech: 'noun', pronunciation: null, definition: 'A formal feud between Great Houses, fought under strict rules.', source: 'Sample dictionary' },
  { headword: 'crysknife', partOfSpeech: 'noun', pronunciation: null, definition: 'A Fremen blade made from a sandworm’s tooth.', source: 'Sample dictionary' },
  { headword: 'Shai-Hulud', partOfSpeech: 'noun', pronunciation: null, definition: 'The Fremen name for the giant sandworm.', source: 'Sample dictionary' },
  { headword: 'mentat', partOfSpeech: 'noun', pronunciation: null, definition: 'A person trained to think with the logic of a computer.', source: 'Sample dictionary' },
  { headword: 'putsch', partOfSpeech: 'noun', pronunciation: 'PUTCH', definition: 'A sudden, violent attempt to overthrow a government.', source: 'Sample dictionary' },
  { headword: 'demimonde', partOfSpeech: 'noun', pronunciation: 'DEM-ee-mond', definition: 'A world on the edge of respectable society.', source: 'Sample dictionary' },
  { headword: 'empyrean', partOfSpeech: 'noun', pronunciation: 'em-pih-REE-un', definition: 'The highest heaven.', source: 'Sample dictionary' },
  { headword: 'adamantine', partOfSpeech: 'adjective', pronunciation: 'ad-uh-MAN-teen', definition: 'Unbreakable; as hard as the hardest stone.', source: 'Sample dictionary' },
  { headword: 'galvanism', partOfSpeech: 'noun', pronunciation: 'GAL-vuh-niz-um', definition: 'Electricity made by a chemical reaction, once used to make dead muscles twitch.', source: 'Sample dictionary' },
  { headword: 'wretch', partOfSpeech: 'noun', pronunciation: 'RETCH', definition: 'A miserable, unfortunate person.', source: 'Sample dictionary' },
];

/** Recent AI notes per crypt; only East of Eden has any (Dune shows "notes but no Recent"). */
export const recentNotes: Record<string, RecentNote[]> = {
  eoe: [
    { noteId: 'n3', title: 'Timshel', gloss: 'Hebrew for “thou mayest”: a choice, not an order.' },
    { noteId: 'n1', title: 'Samuel Hamilton', gloss: 'based on Steinbeck’s own maternal grandfather.' },
    { noteId: 'n2', title: 'Salinas Valley', gloss: 'where Steinbeck grew up, and where the book is set.' },
  ],
};

/** The prototype's answer (S4). The fake ask returns it for any ordinary question, with that question and a new id. */
export const answer: { note: Omit<AiNote, 'id' | 'question'>; furtherReading: ReadingSuggestion[] } = {
  note: {
    title: 'Cain and Abel',
    type: 'PERSON',
    body: 'Adam and Eve’s first two sons. Cain farms; Abel keeps sheep. God accepts Abel’s offering but not Cain’s, and Cain kills his brother. Marked and sent to the land of Nod, “on the east of Eden”, he gives the novel its name.',
    sources: [{ url: 'https://www.kingjamesbibleonline.org/Genesis-Chapter-4/', title: 'Genesis', span: '4:1–16' }],
  },
  furtherReading: [
    {
      title: 'Genesis 4 (King James Version)',
      url: 'https://www.kingjamesbibleonline.org/Genesis-Chapter-4/',
      line: 'The original sixteen verses. A five-minute read.',
      cover: 'brown',
      initials: 'Gen.',
    },
    {
      title: 'Paradise Lost, Book XI',
      url: 'https://www.gutenberg.org/ebooks/26',
      line: 'Milton has the angel Michael show Adam the first murder.',
      cover: 'slate',
      initials: 'P.L.',
    },
  ],
};

/** The safe message a fake model error carries (the prototype's copy). */
export const modelErrorMessage = 'The model didn’t answer: your Anthropic key was refused. Nothing was saved.';

/** The model a fake key test reports for a key that passes. */
export const testedKeyModel = 'Claude Sonnet';

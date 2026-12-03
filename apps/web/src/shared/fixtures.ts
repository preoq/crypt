import type {
  AiNote,
  Book,
  Crypt,
  CryptGraph,
  GraphNode,
  Note,
  ReadingSuggestion,
  RecentNote,
  VocabEntry,
} from '@crypt/contract';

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

const genesis4 = 'https://www.kingjamesbibleonline.org/Genesis-Chapter-4/';
/** Not from the prototype, which gives n1 and n2 no source: the contract needs one (see docs/INTEGRATION.md). */
const fixtureOnlySource = [{ url: 'https://openlibrary.org/search?q=Journal+of+a+Novel', title: 'Journal of a Novel', span: 'letters' }];

/**
 * AI notes per crypt (S6). n3 is the prototype's Timshel note. n1 and n2 exist so Recent's links open: their bodies are
 * the prototype's Recent glosses, and their source is fixture-only (the prototype gives none).
 */
export const notes: Record<string, Note[]> = {
  eoe: [
    {
      id: 'n3',
      cryptId: 'eoe',
      number: 3,
      question: 'timshel',
      title: 'Timshel',
      type: 'WORD',
      body: 'Hebrew, from Genesis 4:7, where God speaks to Cain about sin. Lee and his elders study Hebrew to pin down this one word, and read it as *“thou mayest”*: not a promise or an order, but a choice.',
      sources: [{ url: genesis4, title: 'Genesis', span: '4:7' }],
      edited: false,
      annotation: { id: 'a3', body: 'Lee seems to find this hopeful. Watch how Adam takes it.' },
      linked: [
        { kind: 'note', linkId: 'l3-lee', title: 'Lee', context: null, why: null, cryptId: 'eoe', noteId: 'n4' },
        { kind: 'note', linkId: 'l3-bible', title: 'Bible translations', context: null, why: null, cryptId: 'eoe', noteId: 'n6' },
        { kind: 'theme', linkId: 'l3-fw', title: 'free will', context: '(theme)', why: null },
        {
          kind: 'theme',
          linkId: 'l3-gen',
          title: 'Genesis',
          context: '(theme, also in Paradise Lost)',
          why: {
            note: 'Free will',
            crypt: 'Paradise Lost',
            reason: 'Both turn on whether the fall was chosen: Lee’s “thou mayest” and Milton’s “sufficient to have stood, though free to fall”.',
          },
        },
      ],
    },
    {
      id: 'n1',
      cryptId: 'eoe',
      number: 1,
      question: 'samuel hamilton',
      title: 'Samuel Hamilton',
      type: 'PERSON',
      body: 'Based on Steinbeck’s own maternal grandfather.',
      sources: fixtureOnlySource,
      edited: false,
      annotation: null,
      linked: [],
    },
    {
      id: 'n2',
      cryptId: 'eoe',
      number: 2,
      question: 'salinas valley',
      title: 'Salinas Valley',
      type: 'PLACE',
      body: 'Where Steinbeck grew up, and where the book is set.',
      sources: fixtureOnlySource,
      edited: false,
      annotation: null,
      linked: [],
    },
  ],
};

/** The prototype's answer (S4). The fake ask returns it for any ordinary question, with that question and a new id. */
export const answer: { note: Omit<AiNote, 'id' | 'question'>; furtherReading: ReadingSuggestion[] } = {
  note: {
    title: 'Cain and Abel',
    type: 'PERSON',
    body: 'Adam and Eve’s first two sons. Cain farms; Abel keeps sheep. God accepts Abel’s offering but not Cain’s, and Cain kills his brother. Marked and sent to the land of Nod, “on the east of Eden”, he gives the novel its name.',
    sources: [{ url: genesis4, title: 'Genesis', span: '4:1–16' }],
  },
  furtherReading: [
    {
      title: 'Genesis 4 (King James Version)',
      url: genesis4,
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

const eden = (id: string, label: string, noteId: string, firstLine: string): GraphNode => ({
  kind: 'note',
  id,
  label,
  firstLine,
  cryptId: 'eoe',
  noteId,
});

/** The prototype's East of Eden graph (S9). Edges name the centre by the crypt's id. */
export const edenGraph: CryptGraph = {
  center: 'East of Eden',
  nodes: [
    eden('lee', 'Lee', 'n4', 'The Trasks’ cook, who reads more than anyone in the valley.'),
    eden('sam', 'Samuel Hamilton', 'n1', 'Based on Steinbeck’s own maternal grandfather.'),
    eden('sal', 'Salinas Valley', 'n2', 'Where Steinbeck grew up, and where the book is set.'),
    eden('tim', 'Timshel', 'n3', 'Hebrew for “thou mayest”: a choice, not an order.'),
    eden('cain', 'Cain and Abel', 'n5', 'Adam and Eve’s first two sons.'),
    eden('bible', 'Bible translations', 'n6', 'King James, American Standard, and the Hebrew Lee studies.'),
    eden('trask', 'The Trask brothers', 'n7', 'Two generations of brothers replay Cain and Abel.'),
    eden('jn', 'Journal of a Novel', 'n8', 'Steinbeck’s daily letters to his editor while writing.'),
    eden('cov', 'Pascal Covici', 'n9', 'Steinbeck’s editor, to whom the book is dedicated.'),
    eden('js', 'John Steinbeck', 'n10', 'American novelist, 1902–1968.'),
    { kind: 'theme', id: 'ge', label: 'good & evil' },
    { kind: 'theme', id: 'fw', label: 'free will' },
    { kind: 'theme', id: 'gen', label: 'Genesis' },
    { kind: 'other', id: 'gow', label: 'The Grapes of Wrath', firstLine: 'Steinbeck’s earlier California novel.', cryptId: 'gow', noteId: 'g1' },
    { kind: 'other', id: 'pl', label: 'Paradise Lost', firstLine: 'Free will: “sufficient to have stood, though free to fall”.', cryptId: 'pl', noteId: 'p1' },
    { kind: 'private', id: 'adam', label: 'Adam’s silence', cryptId: 'eoe', noteId: 'm1' },
  ],
  edges: [
    ['eoe', 'lee'], ['eoe', 'sam'], ['eoe', 'sal'], ['eoe', 'tim'], ['eoe', 'cain'], ['eoe', 'trask'], ['eoe', 'js'],
    ['sam', 'cov'], ['js', 'jn'], ['jn', 'cov'], ['sal', 'js'], ['tim', 'bible'], ['tim', 'fw'], ['tim', 'gen'],
    ['cain', 'gen'], ['cain', 'ge'], ['trask', 'ge'], ['trask', 'cain'], ['fw', 'pl'], ['gen', 'pl'], ['sal', 'gow'],
    ['lee', 'tim'], ['adam', 'tim'],
  ].map(([from = '', to = '']) => ({ from, to })),
};

/** The prototype's sparse graph (two notes) for any other crypt, centred on its title. */
export function sparseGraph(cryptId: string, center: string): CryptGraph {
  const note = (id: string) => {
    const node = edenGraph.nodes.find((n) => n.id === id);
    if (node?.kind !== 'note') throw new Error(`No fixture note ${id}`);
    return { ...node, cryptId };
  };
  return {
    center,
    // In the prototype's order: the layout seeds each node by its position.
    nodes: [note('sam'), note('tim')],
    edges: [
      { from: cryptId, to: 'tim' },
      { from: cryptId, to: 'sam' },
    ],
  };
}

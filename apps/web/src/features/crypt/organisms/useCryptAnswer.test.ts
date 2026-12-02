import type { AskResult, VocabEntry } from '@crypt/contract';
import { describe, expect, it, vi } from 'vitest';
import { answer } from '../../../shared/fixtures';
import { listenForShortcuts } from '../../../shared/useShortcuts';
import {
  answerReducer,
  bodyWords,
  canAsk,
  dictionaryOff,
  dictionaryShortcuts,
  idleAnswer,
  inputAfterLookup,
  lookupReducer,
  retryQuestion,
  submitTarget,
  type AnswerEvent,
  type AnswerState,
  type LookupEvent,
  type LookupState,
} from './useCryptAnswer';

const question = 'cain and abel in genesis';
const answered: AskResult = { kind: 'answer', note: { ...answer.note, id: 'new', question }, furtherReading: answer.furtherReading };

const run = (events: AnswerEvent[], from: AnswerState = idleAnswer) => events.reduce(answerReducer, from);
const thinking = run([{ type: 'ask', question }]);
const modelError = run([{ type: 'fail', code: 'model_error', message: 'Refused.' }], thinking);
const limit = run([{ type: 'fail', code: 'limit_reached', message: 'Used up.' }], thinking);

describe('answerReducer', () => {
  it('thinks, streams the answer word by word, then is done', () => {
    expect(thinking).toEqual({ phase: 'thinking', question });

    const streaming = run([{ type: 'result', result: answered }], thinking);
    expect(streaming).toMatchObject({ phase: 'streaming', question, words: 0, note: { title: 'Cain and Abel' } });
    expect(run([{ type: 'word' }, { type: 'word' }], streaming)).toMatchObject({ words: 2 });

    const total = bodyWords(answer.note.body).length;
    const revealed = run(Array.from({ length: total }, (): AnswerEvent => ({ type: 'word' })), streaming);
    const done = run([{ type: 'finish' }], revealed);
    expect(done).toMatchObject({ phase: 'done', question, note: { id: 'new' } });
    expect(done).not.toHaveProperty('words');
  });

  it('shows "Couldn’t verify this" with no answer for an unverified result', () => {
    expect(run([{ type: 'result', result: { kind: 'unverified' } }], thinking)).toEqual({ phase: 'unverified', question });
  });

  it('shows the model error with its safe message, or the limit', () => {
    expect(modelError).toEqual({ phase: 'model-error', question, message: 'Refused.' });
    expect(limit).toEqual({ phase: 'limit', question });
  });

  it('replaces the shown answer with a new question', () => {
    const done = run([{ type: 'result', result: answered }, { type: 'finish' }], thinking);
    expect(run([{ type: 'ask', question: 'who is Lee' }], done)).toEqual({ phase: 'thinking', question: 'who is Lee' });
  });

  it('takes no more questions once the month’s asks are used up', () => {
    expect(canAsk(limit)).toBe(false);
    expect(run([{ type: 'ask', question: 'who is Lee' }], limit)).toBe(limit);
    expect(canAsk(modelError)).toBe(true);
  });

  it('ignores results that arrive when no question is waiting', () => {
    expect(run([{ type: 'result', result: answered }], idleAnswer)).toBe(idleAnswer);
    expect(run([{ type: 'word' }, { type: 'finish' }], thinking)).toBe(thinking);
  });
});

describe('Try again', () => {
  it('re-asks the same question after a model error', () => {
    const question = retryQuestion(modelError);
    expect(question).toBe('cain and abel in genesis');
    expect(run([{ type: 'ask', question: question ?? '' }], modelError)).toEqual(thinking);
  });

  it('has nothing to retry in any other state', () => {
    expect(retryQuestion(idleAnswer)).toBeNull();
    expect(retryQuestion(thinking)).toBeNull();
    expect(retryQuestion(limit)).toBeNull();
  });
});

describe('dismiss (dictionary mode turned on)', () => {
  it('puts a shown answer away, back to the idle layout', () => {
    const done = run([{ type: 'result', result: answered }, { type: 'finish' }], thinking);
    expect(run([{ type: 'dismiss' }], done)).toEqual(idleAnswer);
    expect(run([{ type: 'dismiss' }], modelError)).toEqual(idleAnswer);
  });

  it('keeps a reached limit: back in ask mode the box still takes no questions', () => {
    const away = run([{ type: 'dismiss' }], limit);
    expect(away.phase).toBe('idle');
    expect(canAsk(away)).toBe(false);
    expect(run([{ type: 'ask', question: 'who is Lee' }], away)).toBe(away);
    expect(canAsk(run([{ type: 'dismiss' }], away))).toBe(false);
  });
});

const querulous: VocabEntry = {
  id: 'v1',
  cryptId: 'eoe',
  headword: 'querulous',
  partOfSpeech: 'adjective',
  pronunciation: 'KWER-uh-lus',
  definition: 'Complaining in a whining, peevish way.',
  source: 'Sample dictionary',
};
const lookups = (events: LookupEvent[], from: LookupState = dictionaryOff) => events.reduce(lookupReducer, from);
const ready = lookups([{ type: 'toggle' }]);

describe('dictionary mode', () => {
  it('toggles on and off (the Aa tile, ⌘D and Alt+D all toggle)', () => {
    expect(ready).toEqual({ phase: 'ready' });
    expect(lookups([{ type: 'toggle' }], ready)).toEqual(dictionaryOff);
    const toggle = vi.fn();
    const page = new EventTarget();
    listenForShortcuts(page, () => dictionaryShortcuts(toggle));
    const key = (extra: Record<string, unknown>) =>
      Object.assign(new Event('keydown', { cancelable: true }), { code: '', metaKey: false, ctrlKey: false, altKey: false, ...extra });
    const command = key({ key: 'd', metaKey: true });
    page.dispatchEvent(command);
    page.dispatchEvent(key({ key: 'd', ctrlKey: true }));
    page.dispatchEvent(key({ key: '∂', altKey: true, code: 'KeyD' }));
    page.dispatchEvent(key({ key: 'd' }));
    expect(toggle).toHaveBeenCalledTimes(3);
    expect(command.defaultPrevented).toBe(true);
  });

  it('looks a word up and shows the entry with the word count', () => {
    const looking = lookups([{ type: 'lookup', word: 'querulous' }], ready);
    expect(looking).toEqual({ phase: 'looking', word: 'querulous' });
    expect(lookups([{ type: 'result', result: { kind: 'entry', entry: querulous, wordCount: 11 } }], looking)).toEqual({
      phase: 'entry',
      entry: querulous,
      wordCount: 11,
    });
  });

  it('says not found, naming the word as typed', () => {
    const notFound = lookups([{ type: 'lookup', word: 'xyz' }, { type: 'result', result: { kind: 'not_found' } }], ready);
    expect(notFound).toEqual({ phase: 'not-found', word: 'xyz' });
  });

  it('ignores a second submit while a lookup is in flight, and lookups in ask mode', () => {
    const looking = lookups([{ type: 'lookup', word: 'querulous' }], ready);
    expect(lookups([{ type: 'lookup', word: 'wanton' }], looking)).toBe(looking);
    expect(lookups([{ type: 'lookup', word: 'wanton' }], dictionaryOff)).toBe(dictionaryOff);
  });

  it('drops a result that lands after the mode was turned off', () => {
    const off = lookups([{ type: 'lookup', word: 'querulous' }, { type: 'toggle' }], ready);
    expect(lookups([{ type: 'result', result: { kind: 'not_found' } }], off)).toBe(off);
  });

  it('never asks in dictionary mode, even once the asks are used up; asks otherwise', () => {
    const states: LookupState[] = [ready, lookups([{ type: 'lookup', word: 'x' }], ready), { phase: 'not-found', word: 'x' }];
    for (const state of states) expect(submitTarget(state)).toBe('lookup');
    expect(canAsk(limit)).toBe(false);
    expect(submitTarget(dictionaryOff)).toBe('ask');
  });

  it('clears the box for a found word, and keeps the text when there is no entry', () => {
    expect(inputAfterLookup({ kind: 'entry', entry: querulous, wordCount: 11 }, 'Querulous')).toBe('');
    expect(inputAfterLookup({ kind: 'not_found' }, 'xyz')).toBe('xyz');
  });

  it('"Try the ask box?" turns the mode off, so the kept text is asked next', () => {
    const notFound: LookupState = { phase: 'not-found', word: 'xyz' };
    const off = lookups([{ type: 'toggle' }], notFound);
    expect(off).toEqual(dictionaryOff);
    expect(submitTarget(off)).toBe('ask');
  });
});

import type { AskResult } from '@crypt/contract';
import { describe, expect, it } from 'vitest';
import { answer } from '../../../shared/fixtures';
import { answerReducer, bodyWords, canAsk, idleAnswer, retryQuestion, type AnswerEvent, type AnswerState } from './useCryptAnswer';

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

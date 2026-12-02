import type { AiNote, AskResult, ReadingSuggestion } from '@crypt/contract';
import { useEffect, useReducer, useRef, type RefObject } from 'react';
import { toAskError, useAsk } from '../crypt.api';

type Answer = { note: AiNote; furtherReading: ReadingSuggestion[] };

/** The answer area: idle (S3), then thinking, streaming and done, or unverified, model-error or limit (S4). */
export type AnswerState =
  | { phase: 'idle' }
  | { phase: 'thinking'; question: string }
  | ({ phase: 'streaming'; question: string; words: number } & Answer)
  | ({ phase: 'done'; question: string } & Answer)
  | { phase: 'unverified'; question: string }
  | { phase: 'model-error'; question: string; message: string }
  | { phase: 'limit'; question: string };

export type AnswerEvent =
  | { type: 'ask'; question: string }
  | { type: 'result'; result: AskResult }
  | { type: 'fail'; code: 'model_error' | 'limit_reached'; message: string }
  | { type: 'word' }
  | { type: 'finish' };

export const idleAnswer: AnswerState = { phase: 'idle' };

/** Pacing of the client-side reveal: one word every 45 ms, then done 250 ms after the last (as the prototype). */
const WORD_MS = 45;
const DONE_MS = 250;

export const bodyWords = (body: string) => body.split(' ');

/** Once the month's asks are used up, the ask box takes no more questions this session. */
export const canAsk = (state: AnswerState) => state.phase !== 'limit';

/** The question Try again asks again, or null when there is nothing to retry. */
export const retryQuestion = (state: AnswerState) => (state.phase === 'model-error' ? state.question : null);

export function answerReducer(state: AnswerState, event: AnswerEvent): AnswerState {
  switch (event.type) {
    case 'ask':
      // A new question replaces whatever answer is shown; earlier answers stay as notes.
      return canAsk(state) ? { phase: 'thinking', question: event.question } : state;
    case 'result':
      if (state.phase !== 'thinking') return state;
      return event.result.kind === 'answer'
        ? { phase: 'streaming', question: state.question, words: 0, ...event.result }
        : { phase: 'unverified', question: state.question };
    case 'fail':
      if (state.phase !== 'thinking') return state;
      return event.code === 'limit_reached'
        ? { phase: 'limit', question: state.question }
        : { phase: 'model-error', question: state.question, message: event.message };
    case 'word':
      return state.phase === 'streaming' ? { ...state, words: state.words + 1 } : state;
    case 'finish': {
      if (state.phase !== 'streaming') return state;
      const { words: _words, ...answer } = state;
      return { ...answer, phase: 'done' };
    }
  }
}

/** Asks, reveals the answer word by word, and keeps focus in the ask box. A newer question wins over a slower one. */
export function useCryptAnswer(cryptId: string, askRef: RefObject<HTMLInputElement | null>) {
  const askQuestion = useAsk(cryptId);
  const [state, dispatch] = useReducer(answerReducer, idleAnswer);
  const latest = useRef(0);

  // FAKE: see docs/INTEGRATION.md. The contract returns one result, so the body is revealed here, word by word;
  // how the real answer streams is decided at integration.
  useEffect(() => {
    if (state.phase !== 'streaming') return;
    const last = state.words >= bodyWords(state.note.body).length;
    const timer = setTimeout(() => dispatch({ type: last ? 'finish' : 'word' }), last ? DONE_MS : WORD_MS);
    return () => clearTimeout(timer);
  }, [state]);

  // The ask box moves to the dock (or Try again disappears): keep the reader typing.
  useEffect(() => {
    if (state.phase === 'thinking') askRef.current?.focus();
  }, [state.phase, askRef]);

  async function ask(value: string) {
    const question = value.trim();
    if (!question || !canAsk(state)) return;
    const id = ++latest.current;
    dispatch({ type: 'ask', question });
    try {
      const result = await askQuestion.mutateAsync(question);
      if (id === latest.current) dispatch({ type: 'result', result });
    } catch (error) {
      const { code, message } = toAskError(error);
      if (id === latest.current) dispatch({ type: 'fail', code, message });
    }
  }

  function retry() {
    const question = retryQuestion(state);
    if (question) void ask(question);
  }

  return { state, ask, retry };
}

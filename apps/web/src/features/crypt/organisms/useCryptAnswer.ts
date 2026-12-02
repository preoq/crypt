import type { AiNote, AskResult, LookupResult, ReadingSuggestion, VocabEntry } from '@crypt/contract';
import { useEffect, useReducer, useRef, type RefObject } from 'react';
import { toAskError, useAsk, useLookup } from '../crypt.api';

type Answer = { note: AiNote; furtherReading: ReadingSuggestion[] };

/** The answer area: idle (S3), then thinking, streaming and done, or unverified, model-error or limit (S4). */
export type AnswerState =
  /** limited: the month's asks ran out, then the limit notice was put away for dictionary mode. */
  | { phase: 'idle'; limited?: true }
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
  | { type: 'finish' }
  /** Put the shown answer away (dictionary mode turned on); a reached limit stays reached. */
  | { type: 'dismiss' };

export const idleAnswer: AnswerState = { phase: 'idle' };

/** Pacing of the client-side reveal: one word every 45 ms, then done 250 ms after the last (as the prototype). */
const WORD_MS = 45;
const DONE_MS = 250;

export const bodyWords = (body: string) => body.split(' ');

/** Once the month's asks are used up, the ask box takes no more questions this session. */
export const canAsk = (state: AnswerState) => state.phase !== 'limit' && !(state.phase === 'idle' && state.limited);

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
    case 'dismiss':
      return canAsk(state) ? idleAnswer : { phase: 'idle', limited: true };
  }
}

/** Dictionary mode (S5): off (asking), or on with nothing looked up, a lookup in flight, a found word, or not found. */
export type LookupState =
  | { phase: 'off' }
  | { phase: 'ready' }
  | { phase: 'looking'; word: string }
  | { phase: 'entry'; entry: VocabEntry; wordCount: number }
  | { phase: 'not-found'; word: string };

export type LookupEvent =
  | { type: 'toggle' }
  | { type: 'lookup'; word: string }
  | { type: 'result'; result: LookupResult }
  /** The lookup failed: the prototype has no state for it, so the card goes and the typed word stays. */
  | { type: 'fail' };

export const dictionaryOff: LookupState = { phase: 'off' };

export function lookupReducer(state: LookupState, event: LookupEvent): LookupState {
  switch (event.type) {
    case 'toggle':
      return state.phase === 'off' ? { phase: 'ready' } : dictionaryOff;
    case 'lookup':
      // Off, nothing to look up in; looking, a second submit is ignored.
      return state.phase === 'off' || state.phase === 'looking' ? state : { phase: 'looking', word: event.word };
    case 'result':
      if (state.phase !== 'looking') return state;
      return event.result.kind === 'entry'
        ? { phase: 'entry', entry: event.result.entry, wordCount: event.result.wordCount }
        : { phase: 'not-found', word: state.word };
    case 'fail':
      return state.phase === 'looking' ? { phase: 'ready' } : state;
  }
}

/** Where the box's Enter goes: a lookup in dictionary mode (even once the asks are used up), otherwise an ask. */
export const submitTarget = (lookup: LookupState): 'ask' | 'lookup' => (lookup.phase === 'off' ? 'ask' : 'lookup');

/** What the box holds after a lookup: cleared for a found word, the typed text kept when there is no entry. */
export const inputAfterLookup = (result: LookupResult, typed: string) => (result.kind === 'entry' ? '' : typed);

/** ⌘D (Ctrl+D) and Alt+D turn dictionary mode on and off. */
export const dictionaryShortcuts = (toggle: () => void) => ({ 'mod+d': toggle, 'alt+d': toggle });

/**
 * The ask box: asks and reveals the answer word by word (S4), or in dictionary mode looks words up (S5), keeping
 * focus in the box. A newer question or lookup wins over a slower one.
 */
export function useCryptAnswer(cryptId: string, askRef: RefObject<HTMLInputElement | null>) {
  const askQuestion = useAsk(cryptId);
  const lookupWord = useLookup(cryptId);
  const [state, dispatch] = useReducer(answerReducer, idleAnswer);
  const [lookup, dispatchLookup] = useReducer(lookupReducer, dictionaryOff);
  const latest = useRef(0);
  const latestLookup = useRef(0);
  const dictionary = lookup.phase !== 'off';
  const firstRender = useRef(true);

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

  // Switching mode (by the Aa tile, a shortcut or "Try the ask box?") may move the box: keep the reader typing.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    askRef.current?.focus();
  }, [dictionary, askRef]);

  function toggleDictionary() {
    latestLookup.current++; // a lookup still in flight no longer counts
    dispatchLookup({ type: 'toggle' });
    dispatch({ type: 'dismiss' });
  }

  async function lookUp(value: string) {
    const word = value.trim();
    if (!word || lookup.phase === 'off' || lookup.phase === 'looking') return;
    const id = ++latestLookup.current;
    dispatchLookup({ type: 'lookup', word });
    try {
      const result = await lookupWord.mutateAsync(word);
      if (id !== latestLookup.current) return;
      dispatchLookup({ type: 'result', result });
      if (askRef.current) askRef.current.value = inputAfterLookup(result, askRef.current.value);
    } catch {
      if (id === latestLookup.current) dispatchLookup({ type: 'fail' });
    }
  }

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

  function submit(value: string) {
    void (submitTarget(lookup) === 'lookup' ? lookUp(value) : ask(value));
  }

  return { state, lookup, dictionary, limited: !canAsk(state), submit, retry, toggleDictionary };
}

import type { AiVendor, CreateCryptBody } from '@crypt/contract';
import { useRouter } from 'next/navigation';
import { useReducer } from 'react';
import { useCreateCrypt } from '../../../shared/crypts.api';
import { useSaveAiChoice, useTestKey, useUpdateMe } from '../onboarding.api';

type Step = 1 | 2 | 3 | 4;
type KeyTest = { status: 'idle' | 'testing' | 'invalid' } | { status: 'valid'; model: string | null };

export interface OnboardingState {
  step: Step;
  name: string;
  ai: 'cloud' | 'own';
  vendor: AiVendor;
  /** The own API key. Lives only here, and is cleared whenever step 2 is left. */
  key: string;
  keyTest: KeyTest;
  instructions: string;
}

export type OnboardingAction =
  | { type: 'name'; value: string }
  | { type: 'ai'; value: OnboardingState['ai'] }
  | { type: 'vendor'; value: AiVendor }
  | { type: 'key'; value: string }
  | { type: 'testStarted' }
  | { type: 'testFinished'; valid: boolean; model: string | null }
  | { type: 'instructions'; value: string }
  | { type: 'chip'; line: string }
  | { type: 'next' | 'back' | 'skip' };

/** Where a new crypt opens. S3 isn't built yet; when it is, this becomes `/crypts/${cryptId}`. */
const cryptPath = (_cryptId: string) => '/';

export const initialState = (name: string): OnboardingState => ({
  step: 1,
  name,
  ai: 'cloud',
  vendor: 'anthropic',
  key: '',
  keyTest: { status: 'idle' },
  instructions: '',
});

/** Adds the line on its own line, or removes it when it is already there. */
export function toggleLine(text: string, line: string) {
  const lines = text.split('\n');
  if (lines.includes(line)) return lines.filter((l) => l !== line).join('\n');
  if (text === '' || text.endsWith('\n')) return text + line;
  return `${text}\n${line}`;
}

export const hasLine = (text: string, line: string) => text.split('\n').includes(line);

const forgetKey = { key: '', keyTest: { status: 'idle' } } as const;

function move(state: OnboardingState, step: number): OnboardingState {
  const left = state.step === 2 ? forgetKey : {};
  return { ...state, ...left, step: Math.min(4, Math.max(1, step)) as Step };
}

export function onboardingReducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case 'name':
      return { ...state, name: action.value };
    case 'ai':
      return action.value === state.ai ? state : { ...state, ai: action.value, ...forgetKey };
    case 'vendor':
      return { ...state, vendor: action.value, keyTest: { status: 'idle' } };
    case 'key':
      return { ...state, key: action.value, keyTest: { status: 'idle' } };
    case 'testStarted':
      return { ...state, keyTest: { status: 'testing' } };
    case 'testFinished':
      // A result for a key that has since changed, or a step that was left, is dropped.
      if (state.keyTest.status !== 'testing') return state;
      return { ...state, keyTest: action.valid ? { status: 'valid', model: action.model } : { status: 'invalid' } };
    case 'instructions':
      return { ...state, instructions: action.value };
    case 'chip':
      return { ...state, instructions: toggleLine(state.instructions, action.line) };
    case 'next':
      return move(state, state.step + 1);
    case 'back':
      return move(state, state.step - 1);
    case 'skip':
      if (state.step === 2) return move({ ...state, ai: 'cloud' }, 3);
      if (state.step === 3) return move({ ...state, instructions: '' }, 4);
      return state;
  }
}

/** Whether Continue is enabled. Step 4 enables Create crypt from its own picker. */
export function canContinue(state: OnboardingState) {
  if (state.step === 1) return state.name.trim() !== '';
  if (state.step === 2) return state.ai === 'cloud' || state.keyTest.status === 'valid';
  return true;
}

/** The four onboarding steps as state in one page; a refresh starts again at step 1. */
export function useOnboardingPage(name: string) {
  const router = useRouter();
  const [state, dispatch] = useReducer(onboardingReducer, name, initialState);
  const updateMe = useUpdateMe();
  const saveAi = useSaveAiChoice();
  const testKey = useTestKey();
  const createCrypt = useCreateCrypt();

  /** Drops the key from the mutation state too. */
  function forgetKeyRequests() {
    saveAi.reset();
    testKey.reset();
  }

  async function save() {
    if (state.step === 1) await updateMe.mutateAsync({ name: state.name.trim() });
    if (state.step === 2) {
      const { ai, vendor, key } = state;
      await saveAi.mutateAsync(ai === 'cloud' ? { provider: 'cloud' } : { provider: 'own', vendor, key });
      forgetKeyRequests();
    }
    if (state.step === 3) await updateMe.mutateAsync({ instructions: state.instructions });
  }

  async function next() {
    if (!canContinue(state)) return;
    try {
      await save();
    } catch {
      return; // The prototype has no save-error state yet: stay on the step (docs/INTEGRATION.md).
    }
    dispatch({ type: 'next' });
  }

  function leave(type: 'back' | 'skip') {
    if (state.step === 2) forgetKeyRequests();
    dispatch({ type });
  }

  async function test() {
    dispatch({ type: 'testStarted' });
    const result = await testKey.mutateAsync({ vendor: state.vendor, key: state.key }).catch(() => null);
    testKey.reset();
    dispatch({ type: 'testFinished', valid: result?.valid ?? false, model: result?.model ?? null });
  }

  async function create(crypt: CreateCryptBody) {
    const created = await createCrypt.mutateAsync(crypt).catch(() => null);
    if (created) router.push(cryptPath(created.id));
  }

  return {
    state,
    dispatch,
    canContinue: canContinue(state),
    busy: updateMe.isPending || saveAi.isPending || createCrypt.isPending,
    next,
    back: () => leave('back'),
    skip: () => leave('skip'),
    test,
    create,
  };
}

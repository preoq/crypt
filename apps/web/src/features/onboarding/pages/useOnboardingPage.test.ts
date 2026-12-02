import { describe, expect, it } from 'vitest';
import {
  canContinue,
  hasLine,
  initialState,
  onboardingReducer,
  toggleLine,
  type OnboardingAction,
  type OnboardingState,
} from './useOnboardingPage';

const run = (actions: OnboardingAction[], state: OnboardingState = initialState('')) =>
  actions.reduce(onboardingReducer, state);

describe('step flow', () => {
  it('starts at step 1 with Crypt Cloud and no instructions', () => {
    expect(initialState('Ada')).toMatchObject({ step: 1, name: 'Ada', ai: 'cloud', key: '', instructions: '' });
  });

  it('moves forward and back between 1 and 4 without leaving that range', () => {
    expect(run([{ type: 'back' }]).step).toBe(1);
    expect(run([{ type: 'next' }, { type: 'next' }, { type: 'next' }, { type: 'next' }]).step).toBe(4);
    expect(run([{ type: 'next' }, { type: 'next' }, { type: 'back' }]).step).toBe(2);
  });

  it('skipping step 2 keeps Crypt Cloud and forgets the key', () => {
    const state = run([{ type: 'next' }, { type: 'ai', value: 'own' }, { type: 'key', value: 'sk-1' }, { type: 'skip' }]);
    expect(state).toMatchObject({ step: 3, ai: 'cloud', key: '' });
  });

  it('skipping step 3 leaves the instructions empty', () => {
    const state = run([{ type: 'next' }, { type: 'next' }, { type: 'instructions', value: 'Be brief.' }, { type: 'skip' }]);
    expect(state).toMatchObject({ step: 4, instructions: '' });
  });

  it.each(['next', 'back'] as const)('clears the key when step 2 is left with %s', (type) => {
    const state = run([{ type: 'next' }, { type: 'ai', value: 'own' }, { type: 'key', value: 'sk-1' }, { type }]);
    expect(state.key).toBe('');
    expect(state.keyTest).toEqual({ status: 'idle' });
  });

  it('keeps a typed key when the already chosen row is chosen again', () => {
    const state = run([{ type: 'ai', value: 'own' }, { type: 'key', value: 'sk-1' }, { type: 'ai', value: 'own' }]);
    expect(state.key).toBe('sk-1');
  });
});

describe('key test', () => {
  const own = run([{ type: 'next' }, { type: 'ai', value: 'own' }, { type: 'key', value: 'sk-1' }]);

  it('goes from testing to valid or invalid', () => {
    const testing = onboardingReducer(own, { type: 'testStarted' });
    expect(testing.keyTest).toEqual({ status: 'testing' });
    expect(onboardingReducer(testing, { type: 'testFinished', valid: true, model: 'Claude Sonnet' }).keyTest).toEqual({
      status: 'valid',
      model: 'Claude Sonnet',
    });
    expect(onboardingReducer(testing, { type: 'testFinished', valid: false, model: null }).keyTest).toEqual({
      status: 'invalid',
    });
  });

  it('drops a result that arrives after the key changed', () => {
    const state = run([{ type: 'testStarted' }, { type: 'key', value: 'sk-2' }, { type: 'testFinished', valid: true, model: null }], own);
    expect(state.keyTest).toEqual({ status: 'idle' });
  });
});

describe('Continue enabling', () => {
  it('needs a name on step 1', () => {
    expect(canContinue(initialState(''))).toBe(false);
    expect(canContinue(initialState('   '))).toBe(false);
    expect(canContinue(initialState('Ada'))).toBe(true);
  });

  it('needs Crypt Cloud or a key that tested valid on step 2', () => {
    const cloud = run([{ type: 'next' }]);
    expect(canContinue(cloud)).toBe(true);
    const own = run([{ type: 'ai', value: 'own' }, { type: 'key', value: 'sk-1' }], cloud);
    expect(canContinue(own)).toBe(false);
    expect(canContinue(run([{ type: 'testStarted' }], own))).toBe(false);
    expect(canContinue(run([{ type: 'testStarted' }, { type: 'testFinished', valid: false, model: null }], own))).toBe(false);
    expect(canContinue(run([{ type: 'testStarted' }, { type: 'testFinished', valid: true, model: null }], own))).toBe(true);
  });

  it('is always enabled on step 3', () => {
    expect(canContinue(run([{ type: 'next' }, { type: 'next' }]))).toBe(true);
  });
});

describe('chips', () => {
  it('adds each chip as its own line and removes it again', () => {
    const one = toggleLine('', 'Explain simply.');
    const two = toggleLine(one, 'Don’t add extra plot.');
    expect(two).toBe('Explain simply.\nDon’t add extra plot.');
    expect(toggleLine(two, 'Explain simply.')).toBe('Don’t add extra plot.');
  });

  it('keeps what the reader typed', () => {
    expect(toggleLine('Be brief', 'Two lines max.')).toBe('Be brief\nTwo lines max.');
    expect(toggleLine('Be brief\n', 'Two lines max.')).toBe('Be brief\nTwo lines max.');
  });

  it('shows a chip as added only when its whole line is present', () => {
    expect(hasLine('Explain simply.\nBe brief', 'Explain simply.')).toBe(true);
    expect(hasLine('Explain simply. Please', 'Explain simply.')).toBe(false);
  });

  it('toggles through the reducer', () => {
    const state = run([{ type: 'chip', line: 'Explain simply.' }, { type: 'chip', line: 'Explain simply.' }]);
    expect(state.instructions).toBe('');
  });
});

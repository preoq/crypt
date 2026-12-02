import { describe, expect, it } from 'vitest';
import { failureOf, validateCredentials } from './useAuthForm';

describe('validateCredentials', () => {
  it('passes a full email and a 12-character password on sign-up', () => {
    const values = { email: 'ada@example.com', password: 'correct horse' };
    expect(validateCredentials('sign-up', values)).toEqual({ data: values });
  });

  it('returns the S1 copy for each invalid field', () => {
    expect(validateCredentials('sign-up', { email: 'ada@mail', password: 'horse' })).toEqual({
      fieldErrors: { email: 'Enter a full email address, like name@domain.com.', password: 'Use at least 12 characters.' },
    });
  });

  it('does not apply the length rule on log-in', () => {
    expect(validateCredentials('sign-in', { email: 'ada@example.com', password: 'short' })).toHaveProperty('data');
  });
});

describe('failureOf', () => {
  it('is null when the call succeeds', async () => {
    await expect(failureOf(Promise.resolve({ error: null }))).resolves.toBeNull();
  });

  it("returns Better Auth's message", async () => {
    await expect(failureOf(Promise.resolve({ error: { message: 'Invalid email or password' } }))).resolves.toBe(
      'Invalid email or password',
    );
  });

  // Regression: an unreachable API made the client throw, leaving S1 stuck loading and social sign-in silent.
  it('turns a thrown network error into a message', async () => {
    await expect(failureOf(Promise.reject(new TypeError('Failed to fetch')))).resolves.toMatch(/Could not sign in/);
  });
});

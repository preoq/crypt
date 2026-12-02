'use client';

import { Button } from '../../../shared/atoms/Button';
import { ErrorText } from '../../../shared/atoms/ErrorText';
import { FormField } from '../../../shared/molecules/FormField';
import { textLink } from '../../../shared/textLink';
import { useAuthForm, type AuthMode, type SocialProvider } from './useAuthForm';

const MODES: { value: AuthMode; label: string }[] = [
  { value: 'sign-in', label: 'Log in' },
  { value: 'sign-up', label: 'Sign up' },
];

const PROVIDERS: { id: SocialProvider; name: string; mark: string }[] = [
  { id: 'google', name: 'Google', mark: 'G' },
  { id: 'twitter', name: 'X', mark: 'X' },
];

const providerName = (id: SocialProvider) => PROVIDERS.find((p) => p.id === id)?.name;

/** Organism: the S1 card (mode switch, social sign-in, email form) and the mode link under it. */
export function AuthForm() {
  const { mode, fieldErrors, error, oauthFailed, busy, submit, continueWith, switchMode, onModeKeyDown } =
    useAuthForm();
  const signIn = mode === 'sign-in';

  return (
    <>
      <div className="mt-6 border-[1.5px] border-ink bg-surface p-6 text-left shadow-hard">
        <div role="radiogroup" aria-label="Account" className="flex border-[1.5px] border-ink">
          {MODES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              tabIndex={mode === value ? 0 : -1}
              onClick={() => switchMode(value)}
              onKeyDown={onModeKeyDown}
              className="h-10 flex-1 text-label-l font-medium uppercase not-first:border-l-[1.5px] not-first:border-ink aria-checked:bg-ink aria-checked:text-paper"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex justify-center gap-3">
          {PROVIDERS.map(({ id, name, mark }) => (
            <button
              key={id}
              type="button"
              aria-label={`Continue with ${name}`}
              onClick={() => continueWith(id)}
              className="grid size-12 place-items-center border-[1.5px] border-ink text-lg font-medium transition-colors duration-150 hover:bg-surface"
            >
              {mark}
            </button>
          ))}
        </div>
        {oauthFailed && (
          <ErrorText role="alert" className="mt-1.5 text-center">
            {providerName(oauthFailed)} sign-in didn&apos;t finish. Try again, or use email.
          </ErrorText>
        )}

        <div className="my-4 flex items-center gap-2 text-label leading-normal text-ink-quiet before:flex-1 before:border-t before:border-dashed before:border-ink-quiet after:flex-1 after:border-t after:border-dashed after:border-ink-quiet">
          OR
        </div>

        <form noValidate onSubmit={submit} className="flex flex-col gap-3">
          <FormField label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} />
          <FormField
            label="Password"
            name="password"
            type="password"
            autoComplete={signIn ? 'current-password' : 'new-password'}
            error={fieldErrors.password}
          />
          {error && <ErrorText role="alert">{error}</ErrorText>}
          {/* Per the prototype, a password error leaves 24px above the button instead of 12px. */}
          <Button
            type="submit"
            variant="solid"
            aria-busy={busy || undefined}
            className={`w-full ${fieldErrors.password ? 'mt-3' : ''}`}
          >
            {signIn ? 'Log in' : 'Create account'}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-small">
        {signIn ? 'New here? ' : 'Have an account? '}
        <button
          type="button"
          onClick={() => switchMode(signIn ? 'sign-up' : 'sign-in')}
          className={textLink}
        >
          {signIn ? 'Sign up' : 'Log in'}
        </button>
      </p>
    </>
  );
}

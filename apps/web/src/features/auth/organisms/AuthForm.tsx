'use client';

import { Button } from '../../components/atoms/Button';
import { Heading } from '../../components/atoms/Heading';
import { FormField } from '../../components/molecules/FormField';
import { useAuthForm } from './useAuthForm';

/** Organism: sign-in / sign-up. */
export function AuthForm() {
  const { mode, error, busy, submit, toggleMode } = useAuthForm();
  const signIn = mode === 'sign-in';

  return (
    <>
      <Heading>{signIn ? 'Sign in' : 'Create an account'}</Heading>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {!signIn && <FormField label="Name" name="name" type="text" required autoComplete="name" />}
        <FormField label="Email" name="email" type="email" required autoComplete="email" />
        <FormField
          label="Password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={signIn ? 'current-password' : 'new-password'}
        />
        {error && (
          <p role="alert" className="text-accent">
            {error}
          </p>
        )}
        <Button type="submit" variant="solid" disabled={busy}>
          {signIn ? 'Sign in' : 'Sign up'}
        </Button>
      </form>
      <Button variant="link" onClick={toggleMode} className="self-start">
        {signIn ? 'Create an account' : 'I already have an account'}
      </Button>
    </>
  );
}

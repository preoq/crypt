'use client';

import { Button } from '../../components/atoms/Button';
import { Heading } from '../../components/atoms/Heading';
import { useAccountSummary } from './useAccountSummary';

/** Organism: who is signed in, with a sign-out button. */
export function AccountSummary() {
  const { user, loading, failed, signOut } = useAccountSummary();
  if (loading) return <p className="text-ink-quiet">Loading</p>;
  if (failed || !user) return <p>Could not load your account.</p>;
  return (
    <>
      <Heading>Crypt</Heading>
      <p>Signed in as {user.name}</p>
      <Button onClick={signOut}>Sign out</Button>
    </>
  );
}

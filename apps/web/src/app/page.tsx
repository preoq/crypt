'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { authClient } from '../api/auth-client';
import { NotSignedInError, useMe } from '../api/me';

export default function HomePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, error, isPending } = useMe();

  useEffect(() => {
    if (error instanceof NotSignedInError) router.replace('/login');
  }, [error, router]);

  async function signOut() {
    await authClient.signOut();
    queryClient.clear();
    router.replace('/login');
  }

  if (isPending || error instanceof NotSignedInError) {
    return <main className="p-8 text-ink-quiet">Loading</main>;
  }
  if (error) return <main className="p-8">Could not load your account.</main>;

  return (
    <main className="flex min-h-screen flex-col items-start gap-6 p-8">
      <h1 className="font-display text-4xl">Crypt</h1>
      <p>Signed in as {data.name}</p>
      <button
        type="button"
        onClick={signOut}
        className="border-[1.5px] border-ink px-3 py-1 text-xs tracking-[0.12em] uppercase"
      >
        Sign out
      </button>
    </main>
  );
}

import type { CryptDetail, RecentNote } from '@crypt/contract';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../../shared/molecules/useToast';
import { useShortcuts } from '../../../shared/useShortcuts';
import { forgetCrypt, useCrypt, useDeleteCrypt, useRecentNotes, useUpdateCrypt } from '../crypt.api';
import { dictionaryShortcuts, useCryptAnswer } from '../organisms/useCryptAnswer';

type CryptView = 'skeleton' | 'missing' | 'rename' | 'idle';

/** Skeleton until the crypt and its recent notes have loaded; missing when this user has no such crypt. */
export function cryptView(crypt: CryptDetail | null | undefined, recent: RecentNote[] | undefined, renaming: boolean): CryptView {
  if (crypt === null) return 'missing';
  if (crypt === undefined || recent === undefined) return 'skeleton';
  return renaming ? 'rename' : 'idle';
}

/** The title to save, or null when the rename should just close (blank or unchanged). */
export function renamedTitle(value: string, current: string): string | null {
  const title = value.trim();
  return title === '' || title === current ? null : title;
}

/** The crypt page: its data, asking (S4) and looking up (S5), inline rename, mark as done, delete, and its shortcuts. */
export function useCryptPage(cryptId: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: crypt } = useCrypt(cryptId);
  const { data: recent } = useRecentNotes(cryptId);
  const update = useUpdateCrypt(cryptId);
  const remove = useDeleteCrypt(cryptId);
  const [renaming, setRenaming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const askRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const wasRenaming = useRef(false);
  const deleted = useRef(false);
  const answer = useCryptAnswer(cryptId, askRef);

  useShortcuts({ '/': () => askRef.current?.focus(), ...dictionaryShortcuts(answer.toggleDictionary) });

  // After a delete, forget the crypt once this page is gone, so going back shows not-found, not stale data.
  useEffect(
    () => () => {
      if (deleted.current) forgetCrypt(queryClient, cryptId);
    },
    [queryClient, cryptId],
  );

  // The rename field disappears when renaming ends; hand focus back to the menu it was opened from.
  useEffect(() => {
    if (wasRenaming.current && !renaming) menuRef.current?.focus();
    wasRenaming.current = renaming;
  }, [renaming]);

  async function saveRename(value: string) {
    const title = crypt ? renamedTitle(value, crypt.title) : null;
    if (title) await update.mutateAsync({ title }).catch(() => null);
    setRenaming(false);
  }

  async function markDone() {
    const saved = await update.mutateAsync({ done: true }).then(
      () => true,
      () => false,
    );
    if (saved) toast('Marked as done');
  }

  async function confirmDelete() {
    const ok = await remove.mutateAsync().then(
      () => true,
      () => false,
    );
    if (!ok) return;
    deleted.current = true;
    router.push('/');
  }

  return {
    crypt,
    recent,
    view: cryptView(crypt, recent, renaming),
    askRef,
    answer,
    menuRef,
    startRename: () => setRenaming(true),
    cancelRename: () => setRenaming(false),
    saveRename,
    markDone,
    confirmingDelete,
    setConfirmingDelete,
    confirmDelete,
  };
}

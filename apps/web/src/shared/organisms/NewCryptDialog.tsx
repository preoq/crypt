import * as Dialog from '@radix-ui/react-dialog';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';
import { IconButton } from '../atoms/IconButton';
import { useCreateCrypt } from '../crypts.api';
import { BookPicker } from './BookPicker';
import { useBookPicker } from './useBookPicker';

interface NewCryptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes on close: the + button, or whatever had it when N was pressed. */
  returnFocusTo: () => HTMLElement | null;
}

/** Organism: search for a book and create a crypt for it, then open its page. */
export function NewCryptDialog({ open, onOpenChange, returnFocusTo }: NewCryptDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-scrim" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocusTo()?.focus();
          }}
          className="fixed top-[14vh] left-1/2 z-80 w-140 -translate-x-1/2 border-[1.5px] border-ink bg-surface p-6 shadow-hard"
        >
          <NewCryptForm onCreated={() => onOpenChange(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Mounted only while the dialog is open, so the search starts empty each time. */
function NewCryptForm({ onCreated }: { onCreated: () => void }) {
  const router = useRouter();
  const picker = useBookPicker();
  const create = useCreateCrypt();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!picker.picked) return;
    const crypt = await create.mutateAsync(picker.picked).catch(() => null);
    if (!crypt) return;
    onCreated();
    router.push(`/crypts/${crypt.id}`);
  }

  return (
    <form onSubmit={submit}>
      <div className="flex items-baseline justify-between">
        <Dialog.Title className="font-display text-title-l">New crypt</Dialog.Title>
        <Dialog.Close asChild>
          <IconButton label="Close">
            <Icon name="close" size={16} />
          </IconButton>
        </Dialog.Close>
      </div>
      <div className="mt-4">
        <BookPicker picker={picker} autoFocus />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Dialog.Close asChild>
          <Button variant="ghost">Cancel</Button>
        </Dialog.Close>
        <Button type="submit" variant="solid" disabled={!picker.picked} aria-busy={create.isPending || undefined}>
          Create crypt
        </Button>
      </div>
    </form>
  );
}

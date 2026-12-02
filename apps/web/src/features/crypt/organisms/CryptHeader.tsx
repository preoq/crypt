import type { CryptDetail } from '@crypt/contract';
import { useId, type FormEvent } from 'react';
import { plural } from '../../../shared/plural';

interface CryptHeaderProps {
  crypt: CryptDetail;
  renaming: boolean;
  onSave: (title: string) => void;
  onCancel: () => void;
}

const label = 'text-label text-ink-quiet uppercase';

/** Organism: the crypt's title and meta line, or the inline rename field (Enter saves, Esc cancels). */
export function CryptHeader({ crypt, renaming, onSave, onCancel }: CryptHeaderProps) {
  const id = useId();

  if (!renaming) {
    return (
      <>
        <h1 className="font-display text-display-xl">{crypt.title}</h1>
        <p className={`mt-3 ${label}`}>{[crypt.author, plural(crypt.noteCount, 'note')].filter(Boolean).join(' · ')}</p>
      </>
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(String(new FormData(event.currentTarget).get('title') ?? ''));
  }

  return (
    <>
      <form onSubmit={submit} className="flex justify-center">
        <label className="sr-only" htmlFor={id}>
          Crypt name
        </label>
        <input
          id={id}
          name="title"
          autoFocus
          autoComplete="off"
          defaultValue={crypt.title}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            onCancel();
          }}
          className="w-140 border-b-[1.5px] border-ink bg-transparent pb-2 text-center font-display text-display-xl leading-[1.2] tracking-normal"
        />
      </form>
      <p className={`mt-2 ${label}`}>Enter to save · Esc to cancel</p>
    </>
  );
}

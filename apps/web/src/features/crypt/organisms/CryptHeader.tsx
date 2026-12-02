import type { CryptDetail } from '@crypt/contract';
import { useId, type FormEvent } from 'react';
import { plural } from '../../../shared/plural';

interface CryptHeaderProps {
  crypt: CryptDetail;
  /** Shrunk to the top of the column while answering (S4). */
  docked: boolean;
  renaming: boolean;
  onSave: (title: string) => void;
  onCancel: () => void;
}

const label = 'text-label text-ink-quiet uppercase';

/** Organism: the crypt's title and meta line, or the inline rename field (Enter saves, Esc cancels). */
export function CryptHeader({ crypt, docked, renaming, onSave, onCancel }: CryptHeaderProps) {
  const id = useId();
  const size = docked ? 'text-title-l' : 'text-display-xl';

  if (!renaming) {
    return (
      <>
        <h1 className={`font-display ${size}`}>{crypt.title}</h1>
        <p className={`${docked ? 'mt-1.5' : 'mt-3'} ${label}`}>{[crypt.author, plural(crypt.noteCount, 'note')].filter(Boolean).join(' · ')}</p>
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
          className={`w-140 border-b-[1.5px] border-ink bg-transparent pb-2 text-center font-display ${size} leading-[1.2] tracking-normal`}
        />
      </form>
      <p className={`mt-2 ${label}`}>Enter to save · Esc to cancel</p>
    </>
  );
}

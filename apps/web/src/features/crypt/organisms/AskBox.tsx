import Link from 'next/link';
import type { FormEvent, Ref } from 'react';
import { Icon } from '../../../shared/atoms/Icon';
import { textLink } from '../../../shared/textLink';

interface AskBoxProps {
  inputRef: Ref<HTMLInputElement>;
  onAsk: (question: string) => void;
  /** This month's asks are used up: no more questions, and a note says what to do. */
  limited?: boolean;
}

/** Organism: the ask box and the pen. Enter or the arrow asks; dictionary mode and jotting come with S5 and S7. */
export function AskBox({ inputRef, onAsk, limited = false }: AskBoxProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (limited) return;
    const form = event.currentTarget;
    onAsk(String(new FormData(form).get('q') ?? ''));
    form.reset();
  }

  return (
    <>
      <div className="flex items-stretch gap-4">
        <form
          role="search"
          aria-label="Ask about this book"
          onSubmit={submit}
          className="flex h-16 flex-1 items-center gap-3 border-[1.5px] border-ink bg-surface pr-4 pl-3 shadow-hard focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-ink"
        >
          <button
            type="button"
            aria-pressed={false}
            aria-label="Dictionary mode, off (⌘D)"
            title="Dictionary mode ⌘D"
            className="grid size-8 flex-none place-items-center border border-ink-quiet font-display text-[17px] leading-none text-ink-quiet transition-colors duration-150 hover:border-ink hover:text-ink"
          >
            Aa
          </button>
          <label className="sr-only" htmlFor="ask">
            Ask anything
          </label>
          <input
            ref={inputRef}
            id="ask"
            name="q"
            autoComplete="off"
            placeholder="Ask anything…"
            aria-describedby={limited ? 'ask-limit' : undefined}
            className="h-full min-w-0 flex-1 bg-transparent placeholder:text-ink-quiet focus-visible:outline-none"
          />
          <button
            type="submit"
            aria-label="Ask"
            disabled={limited}
            className="grid size-8 flex-none place-items-center text-accent disabled:cursor-default disabled:text-ink-faint"
          >
            <Icon name="arrowRight" size={18} />
          </button>
        </form>
        <button
          type="button"
          aria-label="Jot a private note (⌘J)"
          title="Jot a note ⌘J"
          className="grid size-16 flex-none place-items-center border-[1.5px] border-ink bg-surface shadow-hard transition-[translate,box-shadow] duration-150 active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-pressed"
        >
          <Icon name="pen" size={18} />
        </button>
      </div>
      {limited && (
        <p id="ask-limit" role="status" className="mt-4 mb-[13px] text-small leading-normal text-ink-quiet">
          You’ve used this month’s asks.{' '}
          <Link href="/settings" className={textLink}>
            Add your own key
          </Link>{' '}
          or{' '}
          <button type="button" className={textLink}>
            go Pro
          </button>
          . Dictionary lookups still work.
        </p>
      )}
    </>
  );
}

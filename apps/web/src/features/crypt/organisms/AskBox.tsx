import Link from 'next/link';
import type { FormEvent, Ref } from 'react';
import { Icon } from '../../../shared/atoms/Icon';
import { textLink } from '../../../shared/textLink';

interface AskBoxProps {
  inputRef: Ref<HTMLInputElement>;
  /** Enter or the arrow: an ask, or a lookup in dictionary mode (the hook decides). */
  onSubmit: (value: string) => void;
  /** Dictionary mode (S5): the box turns accent and looks words up. */
  dictionary: boolean;
  onToggleDictionary: () => void;
  /** This month's asks are used up: no more questions, and a note says what to do. Lookups still work. */
  limited?: boolean;
}

/** Organism: the ask box and the pen. The Aa tile (or ⌘D) switches to dictionary mode; jotting comes with S7. */
export function AskBox({ inputRef, onSubmit, dictionary, onToggleDictionary, limited = false }: AskBoxProps) {
  const asksStopped = limited && !dictionary;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (asksStopped) return;
    const form = event.currentTarget;
    onSubmit(String(new FormData(form).get('q') ?? ''));
    // A lookup keeps the word until its result is in; an ask clears the box at once.
    if (!dictionary) form.reset();
  }

  return (
    <>
      <div className="flex items-stretch gap-4">
        <form
          role="search"
          aria-label={dictionary ? 'Dictionary lookup' : 'Ask about this book'}
          onSubmit={submit}
          className={`flex h-16 flex-1 items-center gap-3 border-[1.5px] bg-surface pr-4 pl-3 transition-[border-color,box-shadow] duration-150 focus-within:outline-2 focus-within:outline-offset-4 ${
            dictionary ? 'border-accent shadow-hard-accent focus-within:outline-accent' : 'border-ink shadow-hard focus-within:outline-ink'
          }`}
        >
          <button
            type="button"
            aria-pressed={dictionary}
            aria-label={`Dictionary mode, ${dictionary ? 'on' : 'off'} (⌘D)`}
            title="Dictionary mode ⌘D"
            onClick={onToggleDictionary}
            className={`grid size-8 flex-none place-items-center border font-display text-[17px] leading-none transition-colors duration-150 ${
              dictionary ? 'border-accent bg-accent text-paper' : 'border-ink-quiet text-ink-quiet hover:border-ink hover:text-ink'
            }`}
          >
            Aa
          </button>
          <label className="sr-only" htmlFor="ask">
            {dictionary ? 'Look up a word' : 'Ask anything'}
          </label>
          <input
            ref={inputRef}
            id="ask"
            name="q"
            autoComplete="off"
            placeholder={dictionary ? 'Look up a word…' : 'Ask anything…'}
            aria-describedby={asksStopped ? 'ask-limit' : undefined}
            className="h-full min-w-0 flex-1 bg-transparent placeholder:text-ink-quiet focus-visible:outline-none"
          />
          {dictionary && (
            <span aria-hidden="true" className="text-label leading-normal whitespace-nowrap text-accent uppercase">
              Dictionary
            </span>
          )}
          <button
            type="submit"
            aria-label={dictionary ? 'Look up' : 'Ask'}
            disabled={asksStopped}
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
      {asksStopped && (
        <p id="ask-limit" role="status" className="mt-4 mb-[13px] text-left text-small leading-normal text-ink-quiet">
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

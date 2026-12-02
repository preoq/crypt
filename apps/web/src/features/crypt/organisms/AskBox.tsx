import type { Ref } from 'react';
import { Icon } from '../../../shared/atoms/Icon';

/** Organism: the ask box and the pen. Typing works; dictionary mode, asking and jotting come with S5, S4 and S7. */
export function AskBox({ inputRef }: { inputRef: Ref<HTMLInputElement> }) {
  return (
    <div className="flex items-stretch gap-4">
      <div
        role="search"
        aria-label="Ask about this book"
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
          className="h-full min-w-0 flex-1 bg-transparent placeholder:text-ink-quiet focus-visible:outline-none"
        />
        <button type="button" aria-label="Ask" className="grid size-8 flex-none place-items-center text-accent">
          <Icon name="arrowRight" size={18} />
        </button>
      </div>
      <button
        type="button"
        aria-label="Jot a private note (⌘J)"
        title="Jot a note ⌘J"
        className="grid size-16 flex-none place-items-center border-[1.5px] border-ink bg-surface shadow-hard transition-[translate,box-shadow] duration-150 active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-pressed"
      >
        <Icon name="pen" size={18} />
      </button>
    </div>
  );
}

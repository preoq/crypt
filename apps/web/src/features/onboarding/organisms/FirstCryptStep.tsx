import type { CreateCryptBody } from '@crypt/contract';
import { useId } from 'react';
import { Icon } from '../../../shared/atoms/Icon';
import { Input } from '../../../shared/atoms/Input';
import { Caret } from '../atoms/Caret';
import { CoverSwatch } from '../atoms/CoverSwatch';
import { StepForm } from '../molecules/StepForm';
import { useBookPicker } from './useBookPicker';

const panel = 'mt-3 border-[1.5px] border-ink bg-surface';
const option = 'flex cursor-pointer items-center gap-3 aria-selected:bg-selection';
const useRow = `${option} border-t border-dashed border-rule p-3 text-small leading-normal`;

interface FirstCryptStepProps {
  onCreate: (crypt: CreateCryptBody) => void;
  onBack: () => void;
  busy: boolean;
}

/** Organism: step 4, search for the book being read and create the first crypt. */
export function FirstCryptStep({ onCreate, onBack, busy }: FirstCryptStepProps) {
  const inputId = useId();
  const { listId, picked, view, options, active, optionId, inputProps, choose } = useBookPicker();
  const term = inputProps.value.trim();

  const optionProps = (index: number) => ({
    id: optionId(index),
    role: 'option' as const,
    'aria-selected': index === active,
    // Keep focus in the field so its blur doesn't close the list before the click lands.
    onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
  });
  const titleRow = (index: number) => {
    const choice = options[index];
    return (
      choice && (
        <li key={index} {...optionProps(index)} onClick={() => choose(choice)} className={useRow}>
          + Use “{term}” as the title
        </li>
      )
    );
  };

  return (
    <StepForm
      title="Your first crypt"
      onSubmit={() => picked && onCreate(picked)}
      submitLabel="Create crypt"
      submitDisabled={!picked}
      busy={busy}
      onBack={onBack}
    >
      <div className="relative">
        <label className="sr-only" htmlFor={inputId}>
          Book title
        </label>
        <Input
          id={inputId}
          tall
          autoFocus
          autoComplete="off"
          placeholder="Search for the book you’re reading"
          {...inputProps}
        />

        {view === 'searching' && (
          <div role="status" className={panel}>
            <p className="p-3 text-small text-ink-quiet">
              <Caret />
              &nbsp; Searching books…
            </p>
          </div>
        )}

        {view === 'results' && (
          <ul id={listId} role="listbox" aria-label="Books" className={panel}>
            {options.map((choice, index) =>
              choice.kind === 'book' ? (
                <li key={index} {...optionProps(index)} onClick={() => choose(choice)} className={`${option} px-3 py-2`}>
                  <CoverSwatch cover={choice.book.cover} />
                  <span>
                    <span className="block font-display text-title-s">{choice.book.title}</span>
                    <span className="text-small text-ink-quiet">
                      {choice.book.author} · {choice.book.year}
                    </span>
                  </span>
                  <span className="ml-auto text-label text-ink-quiet uppercase">Book</span>
                </li>
              ) : (
                titleRow(index)
              ),
            )}
          </ul>
        )}

        {view === 'no-matches' && (
          <div className={panel}>
            <p role="status" className="p-3 text-small text-ink-quiet">
              No books match “{term}”.
            </p>
            <ul id={listId} role="listbox" aria-label="Books">
              {titleRow(0)}
            </ul>
          </div>
        )}

        {view === 'selected' && picked && (
          <div className={`${panel} flex items-center gap-3 p-3`}>
            {picked.cover && <CoverSwatch cover={picked.cover} />}
            <span>
              <span className="block font-display text-title-s">{picked.title}</span>
              {picked.author && (
                <span className="text-small text-ink-quiet">
                  {picked.author} · {picked.year}
                </span>
              )}
            </span>
            <span className="ml-auto text-label text-ink-quiet">
              <Icon name="check" size={16} />
            </span>
          </div>
        )}
      </div>
    </StepForm>
  );
}

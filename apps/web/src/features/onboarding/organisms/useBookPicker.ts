import type { Book, CreateCryptBody } from '@crypt/contract';
import { useId, useState, type KeyboardEvent } from 'react';
import { useBookSearch } from '../onboarding.api';

type PickerOption = { kind: 'book'; book: Book } | { kind: 'title'; title: string };
type PickerView = 'empty' | 'closed' | 'searching' | 'results' | 'no-matches' | 'selected';

/** What the combobox shows under the field. */
export function pickerView(term: string, picked: boolean, open: boolean, books: Book[] | undefined): PickerView {
  if (picked) return 'selected';
  if (term === '') return 'empty';
  if (!open) return 'closed';
  if (!books) return 'searching';
  return books.length ? 'results' : 'no-matches';
}

/** The book matches, then always "Use '<text>' as the title". */
export function pickerOptions(term: string, books: Book[] | undefined): PickerOption[] {
  if (term === '' || !books) return [];
  return [...books.map((book) => ({ kind: 'book' as const, book })), { kind: 'title' as const, title: term }];
}

/** Moves the active option by delta, wrapping at both ends. */
export const moveActive = (active: number, delta: number, count: number) => (active + delta + count) % count;

const toCrypt = (option: PickerOption): CreateCryptBody =>
  option.kind === 'book'
    ? { ...option.book }
    : { title: option.title, author: null, year: null, cover: null };

/** The book-search combobox (ARIA combobox pattern): type, arrow through matches, Enter to pick, Esc to close. */
export function useBookPicker() {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<CreateCryptBody | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const term = query.trim();
  const { data: books } = useBookSearch(picked ? '' : term);
  const view = pickerView(term, Boolean(picked), open, books);
  const options = pickerOptions(term, books);
  const listed = view === 'results' || view === 'no-matches';
  const optionId = (index: number) => `${listId}-${index}`;

  function choose(option: PickerOption) {
    const crypt = toCrypt(option);
    setPicked(crypt);
    setQuery(crypt.title);
    setOpen(false);
  }

  function onChange(value: string) {
    setQuery(value);
    setPicked(null);
    setOpen(true);
    setActive(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const option = options[active];
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      else if (options.length) setActive(moveActive(active, event.key === 'ArrowDown' ? 1 : -1, options.length));
    } else if (event.key === 'Enter' && listed && option) {
      event.preventDefault(); // pick instead of submitting the form
      choose(option);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return {
    listId,
    query,
    picked,
    view,
    options,
    active,
    optionId,
    inputProps: {
      role: 'combobox',
      'aria-controls': listId,
      'aria-autocomplete': 'list' as const,
      'aria-expanded': listed || view === 'searching',
      'aria-activedescendant': listed ? optionId(active) : undefined,
      value: query,
      onChange: (event: { target: { value: string } }) => onChange(event.target.value),
      onKeyDown,
      onBlur: () => setOpen(false),
    },
    choose,
  };
}

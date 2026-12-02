import type { KeyboardEvent } from 'react';

const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Props for one radio of an ARIA radiogroup: only the checked radio is tabbable, and arrow keys move to the
 * next or previous radio (wrapping) and select it.
 */
export function radioProps<T>(values: readonly T[], value: T, checked: T, select: (next: T) => void) {
  return {
    role: 'radio' as const,
    type: 'button' as const,
    'aria-checked': value === checked,
    tabIndex: value === checked ? 0 : -1,
    onClick: () => select(value),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const delta = ARROWS[event.key];
      if (!delta) return;
      event.preventDefault();
      const index = (values.indexOf(value) + delta + values.length) % values.length;
      const next = values[index];
      if (next === undefined) return;
      select(next);
      event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus();
    },
  };
}

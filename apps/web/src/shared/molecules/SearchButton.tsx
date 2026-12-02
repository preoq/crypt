import { Icon } from '../atoms/Icon';
import { Kbd } from '../atoms/Kbd';

/** Molecule: the 40px field that opens ⌘O find ("Search notes" in the sidebar, "Search crypts" on Home). The caller sets its width. */
export function SearchButton({ label, className }: { label: string; className: string }) {
  return (
    <button
      type="button"
      aria-label={`${label} (⌘O)`}
      className={`flex h-10 items-center gap-2 border-[1.5px] border-ink bg-surface px-3 text-left text-ink-quiet ${className}`}
    >
      <Icon name="search" size={16} />
      <span>{label}</span>
      <Kbd>⌘O</Kbd>
    </button>
  );
}

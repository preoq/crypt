import Link from 'next/link';
import { Icon } from '../../../shared/atoms/Icon';
import { SearchButton } from '../../../shared/molecules/SearchButton';

const square = 'grid size-9 flex-none place-items-center border-[1.5px] border-ink no-underline transition-colors duration-150';

/** Organism: the wordmark, then crypt search, the all-crypts graph and +. Without onNewCrypt (loading), only the wordmark. */
export function HomeBar({ onNewCrypt }: { onNewCrypt?: () => void }) {
  return (
    <div className="flex items-center gap-2 border-b border-ink pb-4">
      <h1 className="mr-auto font-display text-title-m leading-none">Crypt</h1>
      {onNewCrypt && (
        <>
          <SearchButton label="Search crypts" className="w-55" />
          <Link href="/graph" aria-label="All-crypts graph" className={`${square} hover:bg-surface`}>
            <Icon name="graph" size={18} />
          </Link>
          <button type="button" aria-label="New crypt (N)" onClick={onNewCrypt} className={`${square} bg-ink text-paper hover:bg-ink/90`}>
            <Icon name="plus" size={18} />
          </button>
        </>
      )}
    </div>
  );
}

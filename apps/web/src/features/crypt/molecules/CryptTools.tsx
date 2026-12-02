import Link from 'next/link';
import { Icon } from '../../../shared/atoms/Icon';

const square =
  'grid size-12 place-items-center border-[1.5px] border-ink no-underline transition-colors duration-150 hover:bg-surface';

/** Molecule: the crypt graph and further-reading squares under the title. The page sets the spacing around them. */
export function CryptTools({ cryptId, className }: { cryptId: string; className: string }) {
  return (
    <div className={`flex justify-center gap-3 ${className}`}>
      <Link href={`/crypts/${cryptId}/graph`} aria-label="Crypt graph" className={square}>
        <Icon name="graph" />
      </Link>
      <Link href={`/crypts/${cryptId}/reading`} aria-label="Further reading" className={square}>
        <Icon name="globe" />
      </Link>
    </div>
  );
}

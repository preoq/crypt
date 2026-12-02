import Link from 'next/link';
import { Icon } from '../../../shared/atoms/Icon';

const square =
  'grid size-12 place-items-center border-[1.5px] border-ink no-underline transition-colors duration-150 hover:bg-surface';

/** Molecule: the crypt graph and further-reading squares under the title. */
export function CryptTools({ cryptId }: { cryptId: string }) {
  return (
    <div className="mt-6 mb-12 flex justify-center gap-3">
      <Link href={`/crypts/${cryptId}/graph`} aria-label="Crypt graph" className={square}>
        <Icon name="graph" />
      </Link>
      <Link href={`/crypts/${cryptId}/reading`} aria-label="Further reading" className={square}>
        <Icon name="globe" />
      </Link>
    </div>
  );
}

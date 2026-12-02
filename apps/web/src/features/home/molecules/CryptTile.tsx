import type { Crypt } from '@crypt/contract';
import Link from 'next/link';
import { coverClass } from '../../../shared/atoms/CoverSwatch';
import { plural } from '../../../shared/plural';
import { tileSize, type TileSize } from './tileSize';

/** Hover for every Home tile: it lifts up-left onto a 4px ink shadow. */
export const tileLift =
  'transition-[translate,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--color-ink)]';

// Cells in the 12-column mosaic (150px rows).
const span: Record<TileSize, string> = {
  large: 'col-span-6 row-span-2',
  medium: 'col-span-3 row-span-2',
  small: 'col-span-3',
};

const kindLabel: Record<Crypt['kind'], string> = { book: 'Book' };

/** Molecule: a crypt as a cover-coloured tile linking to its page, sized by its note count. */
export function CryptTile({ crypt }: { crypt: Crypt }) {
  const size = tileSize(crypt.noteCount);
  const byline = [crypt.author, crypt.year].filter((part) => part !== null).join(' · ');
  return (
    <Link
      href={`/crypts/${crypt.id}`}
      className={`relative flex flex-col p-3 no-underline ${span[size]} ${coverClass[crypt.cover]} ${tileLift} ${
        crypt.cover === 'cream' ? 'after:pointer-events-none after:absolute after:inset-0 after:border-[1.5px] after:border-ink' : ''
      }`}
    >
      <span className="text-label uppercase">{kindLabel[crypt.kind]}</span>
      {crypt.done && <span className="absolute top-3 right-3 text-label uppercase">Done</span>}
      <span className={`mt-auto font-display ${size === 'large' ? 'text-[44px]/[1.1]' : 'text-title-m'}`}>{crypt.title}</span>
      <span className="mt-1.5 flex justify-between text-[11px]">
        <span>{byline}</span>
        <span>{plural(crypt.noteCount, 'note')}</span>
      </span>
    </Link>
  );
}

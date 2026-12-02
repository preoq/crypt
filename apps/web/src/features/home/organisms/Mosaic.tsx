import type { Crypt } from '@crypt/contract';
import { CryptTile, tileLift } from '../molecules/CryptTile';

const grid = 'mt-6 grid flex-1 grid-flow-row-dense auto-rows-[150px] grid-cols-12 content-start gap-2';

/** Organism: every crypt as a tile, in list order; with none, one dashed tile that opens the new-crypt dialog. */
export function Mosaic({ crypts, onNewCrypt }: { crypts: Crypt[]; onNewCrypt: () => void }) {
  return (
    <div className={grid}>
      {crypts.length > 0 ? (
        crypts.map((crypt) => <CryptTile key={crypt.id} crypt={crypt} />)
      ) : (
        <button
          type="button"
          onClick={onNewCrypt}
          className={`col-span-4 row-span-2 grid place-items-center border-[1.5px] border-dashed border-ink-quiet p-3 text-ink-quiet ${tileLift}`}
        >
          + Add the book you’re reading
        </button>
      )}
    </div>
  );
}

// The prototype's loading pattern: one large tile, three medium, three small (a 6-column grid, here in 12).
const placeholders = ['col-span-6 row-span-2', ...Array(3).fill('col-span-4 row-span-2'), ...Array(3).fill('col-span-4')];

/** Organism: the mosaic while the crypt list loads. The page marks itself aria-busy. */
export function MosaicSkeleton() {
  return (
    <div className={grid}>
      {placeholders.map((cell, index) => (
        <div key={index} aria-hidden="true" className={`bg-selection ${cell}`} />
      ))}
    </div>
  );
}

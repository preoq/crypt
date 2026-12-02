import type { Cover } from '@crypt/contract';

/** A cover's background and text colour: light covers take ink text, dark ones paper. */
export const coverClass: Record<Cover, string> = {
  rust: 'bg-cover-rust text-paper',
  ochre: 'bg-cover-ochre text-ink',
  navy: 'bg-cover-navy text-paper',
  slate: 'bg-cover-slate text-paper',
  plum: 'bg-cover-plum text-paper',
  olive: 'bg-cover-olive text-paper',
  orange: 'bg-cover-orange text-ink',
  brown: 'bg-cover-brown text-paper',
  cream: 'bg-cover-cream text-ink',
};

/** Atom: a book cover in its colour; small (22 × 30), or with initials (40 × 56) for a reading row. */
export function CoverSwatch({ cover, initials }: { cover: Cover; initials?: string }) {
  if (initials === undefined) {
    return <span aria-hidden="true" className={`h-[30px] w-[22px] flex-none ${coverClass[cover]}`} />;
  }
  return (
    <span
      aria-hidden="true"
      className={`flex h-14 w-10 flex-none items-end p-1 font-display text-[13px] leading-none ${coverClass[cover]}`}
    >
      {initials}
    </span>
  );
}

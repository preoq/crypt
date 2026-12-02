import type { Cover } from '@crypt/contract';

const coverClass: Record<Cover, string> = {
  rust: 'bg-cover-rust',
  ochre: 'bg-cover-ochre',
  navy: 'bg-cover-navy',
  slate: 'bg-cover-slate',
  plum: 'bg-cover-plum',
  olive: 'bg-cover-olive',
  orange: 'bg-cover-orange',
  brown: 'bg-cover-brown',
  cream: 'bg-cover-cream',
};

/** Atom: a small book cover in its colour (22 × 30). */
export function CoverSwatch({ cover }: { cover: Cover }) {
  return <span aria-hidden="true" className={`h-[30px] w-[22px] flex-none ${coverClass[cover]}`} />;
}

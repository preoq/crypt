import type { NodeKind } from '../organisms/camera';

// The node's colour, as the graph draws it: notes ink, themes faint, other crypts accent, private hollow.
const fill: Record<Exclude<NodeKind, 'center'>, string> = {
  note: 'bg-ink',
  theme: 'bg-ink-faint',
  other: 'bg-accent',
  private: 'border-[1.5px] border-ink',
};

/** Atom: an 8px round dot keying a node kind (in the legend and the list). Round, like the graph's nodes. */
export function Dot({ kind, className = '' }: { kind: Exclude<NodeKind, 'center'>; className?: string }) {
  return <span aria-hidden="true" className={`inline-block size-2 flex-none rounded-full ${fill[kind]} ${className}`} />;
}

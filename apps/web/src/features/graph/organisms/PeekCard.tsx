import Link from 'next/link';
import { Icon } from '../../../shared/atoms/Icon';
import { textLink } from '../../../shared/textLink';
import type { GraphModelNode, Peek } from '../pages/useGraphPage';

const kindLabel = { center: 'Note', note: 'Note', theme: 'Theme', other: 'Other crypt', private: 'Private' } as const;

/** Organism: a node's kind, title and first line beside it; pinned, a dialog with a link to its note. */
export function PeekCard({ node, peek, pinned }: { node: GraphModelNode; peek: Peek; pinned: boolean }) {
  return (
    <div
      role={pinned ? 'dialog' : 'tooltip'}
      aria-label={pinned ? node.label : undefined}
      style={{ left: peek.left, top: peek.top }}
      className={`absolute z-40 w-65 border-[1.5px] border-ink bg-surface px-4 py-3 text-[12px] ${pinned ? 'shadow-hard' : ''}`}
    >
      <span className="text-label text-ink-quiet uppercase">
        {node.kind === 'private' && <Icon name="lock" size={10} />} {kindLabel[node.kind]}
      </span>
      <p className="my-1 font-display text-title-s">{node.label}</p>
      {node.line && <p>{node.line}</p>}
      {pinned && node.href && (
        <Link href={node.href} className={`mt-2 inline-block ${textLink}`}>
          open →
        </Link>
      )}
    </div>
  );
}

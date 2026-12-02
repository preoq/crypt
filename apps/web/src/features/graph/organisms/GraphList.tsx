import Link from 'next/link';
import { textLink } from '../../../shared/textLink';
import { Dot } from '../atoms/Dot';
import type { GraphModelNode } from '../pages/useGraphPage';

const groups = [
  { kind: 'note', heading: 'Notes' },
  { kind: 'theme', heading: 'Themes' },
  { kind: 'other', heading: 'In other crypts' },
  { kind: 'private', heading: 'Private notes' },
] as const;

/** Organism: the graph as text, grouped by kind: the accessible alternative to the canvas. */
export function GraphList({ nodes }: { nodes: GraphModelNode[] }) {
  return (
    <div className="mx-auto w-160 pt-10">
      {groups.map(({ kind, heading }) => {
        const members = nodes.filter((node) => node.kind === kind);
        if (members.length === 0) return null;
        return (
          <section key={kind}>
            <h2 className="mt-6 mb-[0.83em] text-label text-ink uppercase">{heading}</h2>
            <ul>
              {members.map((node) => (
                <li key={node.id} className="flex gap-4 border-b border-dashed border-rule py-2.5">
                  <Dot kind={kind} className="mt-[7px]" />
                  <span>
                    {node.href ? (
                      <Link href={node.href} className={textLink}>
                        {node.label}
                      </Link>
                    ) : (
                      node.label
                    )}
                    {node.line && (
                      <>
                        {' '}
                        <span className="text-small text-ink-quiet">— {node.line}</span>
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

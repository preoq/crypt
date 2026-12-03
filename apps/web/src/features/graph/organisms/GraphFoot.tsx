import { Dot } from '../atoms/Dot';

const legend = [
  { kind: 'note', label: 'Note' },
  { kind: 'theme', label: 'Theme' },
  { kind: 'other', label: 'Other crypt' },
  { kind: 'private', label: 'Private' },
] as const;

const caps = 'text-label text-ink-quiet uppercase';

/** Organism: the legend at the bottom left of the graph and the controls hint at the bottom right. */
export function GraphFoot() {
  return (
    <div className="pointer-events-none absolute right-8 bottom-6 left-6 flex items-end justify-between gap-6">
      <div className={`pointer-events-auto flex flex-none items-center gap-6 ${caps}`}>
        {legend.map(({ kind, label }) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <Dot kind={kind} />
            {label}
          </span>
        ))}
      </div>
      <p className={`pointer-events-auto text-right ${caps}`}>Drag to rotate · scroll to zoom · hover to peek, click to pin</p>
    </div>
  );
}

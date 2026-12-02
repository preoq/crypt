import Link from 'next/link';
import { plural } from '../../../shared/plural';
import { textLink } from '../../../shared/textLink';
import type { LookupState } from './useCryptAnswer';

interface DictionaryCardProps {
  cryptId: string;
  lookup: Exclude<LookupState, { phase: 'off' }>;
  /** "Try the ask box?": back to asking, the typed word kept. */
  onTryAsk: () => void;
}

const card = 'mt-4 border border-dashed border-ink-quiet px-4 pt-4 pb-3 text-left';

/** Organism: under the box in dictionary mode, the word found and saved, or why there is no entry. */
export function DictionaryCard({ cryptId, lookup, onTryAsk }: DictionaryCardProps) {
  // The status region stays put while the mode is on, so each result is announced.
  return <div role="status">{content()}</div>;

  function content() {
    switch (lookup.phase) {
      case 'ready':
      case 'looking':
        return null;
      case 'not-found':
        return (
          <div className={card}>
            <p className="text-body">
              No entry for “{lookup.word}”.{' '}
              <button type="button" onClick={onTryAsk} className={textLink}>
                Try the ask box?
              </button>
            </p>
          </div>
        );
      case 'entry': {
        const { entry, wordCount } = lookup;
        return (
          <div className={card}>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[26px]/[1.2]">{entry.headword}</span>
              <span className="text-small text-ink-quiet">
                {[entry.partOfSpeech, entry.pronunciation].filter(Boolean).join(' · ')}
              </span>
            </div>
            <p className="mt-1 mb-2 text-body">{entry.definition}</p>
            <p className="text-small text-ink-quiet">
              Added to{' '}
              <Link href={`/crypts/${cryptId}/vocabulary`} className={textLink}>
                vocabulary
              </Link>{' '}
              · {plural(wordCount, 'word')}
            </p>
          </div>
        );
      }
    }
  }
}

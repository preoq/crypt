import Link from 'next/link';
import { Button, buttonClass } from '../../../shared/atoms/Button';
import { Caret } from '../../../shared/atoms/Caret';
import { CoverSwatch } from '../../../shared/atoms/CoverSwatch';
import { textLink } from '../../../shared/textLink';
import { bodyWords, type AnswerState } from './useCryptAnswer';

interface CryptAnswerProps {
  cryptId: string;
  answer: Exclude<AnswerState, { phase: 'idle' }>;
  onRetry: () => void;
}

const meta = 'mt-4 text-xs leading-normal text-ink-quiet';

/** Organism: the question as a breadcrumb, then the answer, "Couldn't verify this", or why nothing came back. */
export function CryptAnswer({ cryptId, answer, onRetry }: CryptAnswerProps) {
  return (
    <article className="mt-12 pb-20 text-left">
      <p className="text-small leading-normal text-ink-quiet">↳ {answer.question}</p>
      <AnswerBody cryptId={cryptId} answer={answer} onRetry={onRetry} />
    </article>
  );
}

function AnswerBody({ cryptId, answer, onRetry }: CryptAnswerProps) {
  switch (answer.phase) {
    case 'thinking':
      return (
        <p aria-live="polite" className="mt-4 text-body">
          <Caret size="text" />
          <span className="sr-only">Thinking</span>
        </p>
      );
    case 'unverified':
      return (
        <>
          <p className={meta}>Couldn’t verify this · not saved</p>
          <p className="mt-3 text-small text-ink-quiet">No source backed this answer, so nothing was saved.</p>
        </>
      );
    case 'model-error':
      return (
        <div role="alert" className="mt-4 border border-accent px-4 py-3 text-small leading-normal text-accent">
          {answer.message}
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={onRetry}>
              Try again
            </Button>
            <Link href="/settings" className={buttonClass('ghost', 'sm')}>
              Check key in settings
            </Link>
          </div>
        </div>
      );
    case 'limit':
      return null;
    case 'streaming':
    case 'done': {
      const { note, furtherReading } = answer;
      const words = bodyWords(note.body);
      const shown = answer.phase === 'streaming' ? answer.words : words.length;
      return (
        <>
          <h2 className="mt-[13px] mb-4 font-display text-title-l">{note.title}</h2>
          <p aria-live="polite" aria-busy={answer.phase === 'streaming'} className="text-body">
            {words.slice(0, shown).join(' ')}
            {shown < words.length && <Caret size="text" />}
          </p>
          {answer.phase === 'done' && (
            <>
              <p className={meta}>
                {note.sources.map((source) => `${source.title} ${source.span}`).join('; ')} · saved as a note ·{' '}
                <Link href={`/crypts/${cryptId}/notes/${note.id}`} className={`text-ink ${textLink}`}>
                  open
                </Link>
              </p>
              {furtherReading.length > 0 && (
                <>
                  <hr className="mt-6 border-t border-dashed border-rule" />
                  <p className="mt-6">
                    <span className="text-label text-ink-quiet uppercase">Further reading · optional</span>
                  </p>
                  <ul className="mt-3">
                    {furtherReading.map((item) => (
                      <li key={item.url} className="flex items-start gap-4 py-2">
                        <CoverSwatch cover={item.cover} initials={item.initials} />
                        <div>
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className={`font-medium ${textLink}`}>
                            {item.title} <span aria-hidden="true">↗</span>
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                          <p className="mt-0.5 text-small text-ink-quiet">{item.line}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </>
      );
    }
  }
}

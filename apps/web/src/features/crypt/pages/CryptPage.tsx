'use client';

import { notFound, useParams } from 'next/navigation';
import { SkipLink } from '../../../shared/atoms/SkipLink';
import { ConfirmDialog } from '../../../shared/organisms/ConfirmDialog';
import { plural } from '../../../shared/plural';
import { AppShell } from '../../../shared/templates/AppShell';
import { CryptTools } from '../molecules/CryptTools';
import { AskBox } from '../organisms/AskBox';
import { CryptAnswer } from '../organisms/CryptAnswer';
import { CryptHeader } from '../organisms/CryptHeader';
import { CryptMenu } from '../organisms/CryptMenu';
import { DictionaryCard } from '../organisms/DictionaryCard';
import { CryptSkeleton } from '../organisms/CryptSkeleton';
import { RecentNotes } from '../organisms/RecentNotes';
import { useCryptPage } from './useCryptPage';

/** S3, S4 and S5: the crypt page. Skeleton, idle, zero notes, rename, answering and dictionary mode are states of this one page. */
export function CryptPage() {
  const { cryptId } = useParams<{ cryptId: string }>();
  const page = useCryptPage(cryptId);
  const { crypt, recent, view } = page;
  const answer = page.answer.state;
  const { lookup } = page.answer;
  if (view === 'missing') notFound();

  function header(docked: boolean) {
    return (
      crypt && (
        <CryptHeader
          crypt={crypt}
          docked={docked}
          renaming={view === 'rename'}
          onSave={page.saveRename}
          onCancel={page.cancelRename}
        />
      )
    );
  }

  const askBox = (
    <AskBox
      inputRef={page.askRef}
      onSubmit={page.answer.submit}
      dictionary={page.answer.dictionary}
      onToggleDictionary={page.answer.toggleDictionary}
      limited={page.answer.limited}
    />
  );

  return (
    <AppShell
      activeCryptId={cryptId}
      skipLink={<SkipLink href="#ask">Skip to the ask box</SkipLink>}
      corner={
        view !== 'skeleton' && (
          <CryptMenu
            cryptId={cryptId}
            triggerRef={page.menuRef}
            onRename={page.startRename}
            onMarkDone={page.markDone}
            onDelete={() => page.setConfirmingDelete(true)}
          />
        )
      }
    >
      {crypt && recent && view !== 'skeleton' && answer.phase !== 'idle' ? (
        // S4: the title docks at the top, the answer fills the column, the ask box docks at the bottom.
        <div className="flex min-h-screen flex-col">
          <div className="mx-auto w-160">
            <div className="pt-12 text-center">
              {header(true)}
              <CryptTools cryptId={cryptId} className="mt-4" />
            </div>
            <CryptAnswer cryptId={cryptId} answer={answer} onRetry={page.answer.retry} />
          </div>
          <div className="sticky bottom-0 mt-auto bg-linear-to-t from-paper from-75% to-transparent pt-6 pb-8">
            <div className="mx-auto w-160">{askBox}</div>
          </div>
        </div>
      ) : (
        // In dictionary mode every focus ring in the column turns accent.
        <div
          aria-busy={view === 'skeleton' || undefined}
          className={`mx-auto w-160 pt-42.5 text-center ${lookup.phase !== 'off' ? '[&_:focus-visible]:outline-accent' : ''}`}
        >
          {crypt && recent && view !== 'skeleton' ? (
            <>
              {header(false)}
              <CryptTools cryptId={cryptId} className="mt-6 mb-12" />
              {askBox}
              <div className="sr-only" aria-live="polite">
                {lookup.phase !== 'off' && 'Dictionary mode on'}
              </div>
              {lookup.phase !== 'off' && (
                <DictionaryCard cryptId={cryptId} lookup={lookup} onTryAsk={page.answer.toggleDictionary} />
              )}
              <RecentNotes crypt={crypt} notes={recent} />
            </>
          ) : (
            <CryptSkeleton />
          )}
        </div>
      )}
      {crypt && (
        <ConfirmDialog
          open={page.confirmingDelete}
          onOpenChange={page.setConfirmingDelete}
          title={`Delete ${crypt.title}?`}
          description={`Its ${plural(crypt.noteCount, 'note')}, ${plural(crypt.wordCount, 'word')} and ${plural(crypt.readingCount, 'reading link')} go with it. This can’t be undone.`}
          confirmLabel="Delete crypt"
          onConfirm={page.confirmDelete}
          returnFocusTo={() => page.menuRef.current}
        />
      )}
    </AppShell>
  );
}

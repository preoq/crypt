'use client';

import { notFound, useParams } from 'next/navigation';
import { SkipLink } from '../../../shared/atoms/SkipLink';
import { ConfirmDialog } from '../../../shared/organisms/ConfirmDialog';
import { plural } from '../../../shared/plural';
import { AppShell } from '../../../shared/templates/AppShell';
import { CryptTools } from '../molecules/CryptTools';
import { AskBox } from '../organisms/AskBox';
import { CryptHeader } from '../organisms/CryptHeader';
import { CryptMenu } from '../organisms/CryptMenu';
import { CryptSkeleton } from '../organisms/CryptSkeleton';
import { RecentNotes } from '../organisms/RecentNotes';
import { useCryptPage } from './useCryptPage';

/** S3: the crypt page. Skeleton, idle, zero notes and rename are states of this one page. */
export function CryptPage() {
  const { cryptId } = useParams<{ cryptId: string }>();
  const page = useCryptPage(cryptId);
  const { crypt, recent, view } = page;
  if (view === 'missing') notFound();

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
      <div aria-busy={view === 'skeleton' || undefined} className="mx-auto w-160 pt-42.5 text-center">
        {crypt && recent && view !== 'skeleton' ? (
          <>
            <CryptHeader
              crypt={crypt}
              renaming={view === 'rename'}
              onSave={page.saveRename}
              onCancel={page.cancelRename}
            />
            <CryptTools cryptId={cryptId} />
            <AskBox inputRef={page.askRef} />
            <RecentNotes crypt={crypt} notes={recent} />
          </>
        ) : (
          <CryptSkeleton />
        )}
      </div>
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

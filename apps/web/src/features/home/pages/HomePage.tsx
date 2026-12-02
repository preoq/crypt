'use client';

import { NewCryptDialog } from '../../../shared/organisms/NewCryptDialog';
import { HomeBar } from '../organisms/HomeBar';
import { HomeFooter } from '../organisms/HomeFooter';
import { Mosaic, MosaicSkeleton } from '../organisms/Mosaic';
import { HomeTemplate } from '../templates/HomeTemplate';
import { cryptTotals, useHomePage } from './useHomePage';

export function HomePage() {
  const { user, failed, crypts, cryptsFailed, newCrypt } = useHomePage();
  if (failed) return <p>Could not load your account.</p>;

  return (
    <>
      {!user || (!crypts && !cryptsFailed) ? (
        <HomeTemplate busy bar={<HomeBar />}>
          <MosaicSkeleton />
        </HomeTemplate>
      ) : (
        <HomeTemplate
          bar={<HomeBar onNewCrypt={newCrypt.openDialog} />}
          footer={<HomeFooter user={user} totals={crypts && cryptTotals(crypts)} />}
        >
          {crypts ? (
            <Mosaic crypts={crypts} onNewCrypt={newCrypt.openDialog} />
          ) : (
            <p className="mt-6 flex-1 text-ink-quiet">Could not load your crypts.</p>
          )}
        </HomeTemplate>
      )}
      <NewCryptDialog open={newCrypt.open} onOpenChange={newCrypt.setOpen} returnFocusTo={newCrypt.returnFocus} />
    </>
  );
}

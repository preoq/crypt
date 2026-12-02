import { AccountMenu } from '../../../shared/organisms/AccountMenu';

/** Organism: the account menu on the left, "N crypts · N notes" on the right (left out when the list failed to load). */
export function HomeFooter({ user, totals }: { user: { name: string; email: string }; totals?: string }) {
  return (
    <footer className="mt-8 flex items-center justify-between border-t border-ink py-3">
      <AccountMenu user={user} compact />
      {totals && <span className="text-label text-ink-quiet uppercase">{totals}</span>}
    </footer>
  );
}

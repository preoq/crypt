import { AccountSummary } from '../organisms/AccountSummary';
import { AccountTemplate } from '../templates/AccountTemplate';

export function HomePage() {
  return (
    <AccountTemplate>
      <AccountSummary />
    </AccountTemplate>
  );
}

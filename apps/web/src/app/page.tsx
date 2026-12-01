import { AccountSummary } from '../features/me/AccountSummary';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-start gap-6 p-8">
      <AccountSummary />
    </main>
  );
}

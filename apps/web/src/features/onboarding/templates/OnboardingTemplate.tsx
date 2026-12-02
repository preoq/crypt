import type { ReactNode } from 'react';

const STEPS = [1, 2, 3, 4];

/** Template: wordmark, 4-segment progress bar, and the 560px onboarding column. No sidebar. */
export function OnboardingTemplate({ step, children }: { step: number; children: ReactNode }) {
  return (
    <main className="relative min-h-screen">
      <span className="absolute top-6 left-8 font-display text-title-m leading-none">Crypt</span>
      <div
        role="progressbar"
        aria-label={`Step ${step} of 4`}
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={4}
        className="absolute top-9 right-8 flex gap-1"
      >
        {STEPS.map((i) => (
          <span key={i} className={`h-[3px] w-7 ${i <= step ? 'bg-ink' : 'bg-rule'}`} />
        ))}
      </div>
      <div className="mx-auto w-140 pt-[150px]">{children}</div>
    </main>
  );
}

import type { FormEvent, ReactNode } from 'react';
import { Button } from '../../../shared/atoms/Button';

interface StepFormProps {
  title: ReactNode;
  children: ReactNode;
  /** Runs on the submit button and on Enter; the disabled button blocks both. */
  onSubmit: () => void;
  submitLabel: string;
  submitDisabled?: boolean;
  busy?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
}

/** Molecule: one onboarding step: display title, the step's fields, then Back, Skip and the submit button. */
export function StepForm({ title, children, onSubmit, submitLabel, submitDisabled = false, busy = false, onBack, onSkip }: StepFormProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={submit}>
      <h1 className="mb-8 font-display text-display">{title}</h1>
      {children}
      <div className="mt-10 flex items-center gap-6">
        {onBack && (
          <Button variant="ghost" onClick={onBack}>
            ← Back
          </Button>
        )}
        {onSkip ? (
          <Button variant="ghost" onClick={onSkip} className="ml-auto">
            Skip
          </Button>
        ) : (
          <span className="ml-auto" />
        )}
        <Button type="submit" variant="solid" disabled={submitDisabled} aria-busy={busy || undefined}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

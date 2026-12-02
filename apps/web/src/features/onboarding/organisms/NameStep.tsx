import { useId } from 'react';
import { StepForm } from '../molecules/StepForm';

interface NameStepProps {
  name: string;
  onName: (name: string) => void;
  onContinue: () => void;
  canContinue: boolean;
  busy: boolean;
}

/** Organism: step 1, the reader's name in an underlined serif field. */
export function NameStep({ name, onName, onContinue, canContinue, busy }: NameStepProps) {
  const id = useId();
  return (
    <StepForm
      title={<label htmlFor={id}>Your name</label>}
      onSubmit={onContinue}
      submitLabel="Continue"
      submitDisabled={!canContinue}
      busy={busy}
    >
      <input
        id={id}
        autoFocus
        autoComplete="name"
        placeholder="Your name"
        value={name}
        onChange={(event) => onName(event.target.value)}
        className="w-full border-b-[1.5px] border-ink bg-transparent pb-2 font-display text-title-l leading-[1.2] placeholder:text-ink-quiet"
      />
    </StepForm>
  );
}

import { useId, type Dispatch } from 'react';
import { StepForm } from '../molecules/StepForm';
import { hasLine, type OnboardingAction } from '../pages/useOnboardingPage';

/** Each chip adds or removes "<chip>." as its own line. */
const CHIPS = ['Explain simply', 'Don’t add extra plot', 'Two lines max'];

interface InstructionsStepProps {
  instructions: string;
  dispatch: Dispatch<OnboardingAction>;
  onContinue: () => void;
  onBack: () => void;
  onSkip: () => void;
  busy: boolean;
}

/** Organism: step 3, custom instructions with suggestion chips. */
export function InstructionsStep({ instructions, dispatch, onContinue, onBack, onSkip, busy }: InstructionsStepProps) {
  const id = useId();
  return (
    <StepForm
      title={<label htmlFor={id}>Instructions</label>}
      onSubmit={onContinue}
      submitLabel="Continue"
      busy={busy}
      onBack={onBack}
      onSkip={onSkip}
    >
      <textarea
        id={id}
        autoFocus
        placeholder="Anything Crypt should keep in mind"
        value={instructions}
        onChange={(event) => dispatch({ type: 'instructions', value: event.target.value })}
        className="block min-h-42 w-full resize-y border-[1.5px] border-ink bg-surface p-3 leading-[1.6] placeholder:text-ink-quiet"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {CHIPS.map((chip) => {
          const line = `${chip}.`;
          const added = hasLine(instructions, line);
          return (
            <button
              key={chip}
              type="button"
              aria-pressed={added}
              onClick={() => dispatch({ type: 'chip', line })}
              className="inline-flex h-8 items-center border border-dashed border-ink-quiet px-3 text-xs transition-colors duration-150 hover:bg-surface aria-pressed:border-solid aria-pressed:border-ink"
            >
              {added ? '✓' : '+'} {chip}
            </button>
          );
        })}
      </div>
    </StepForm>
  );
}

import type { CreateCryptBody } from '@crypt/contract';
import { BookPicker } from '../../../shared/organisms/BookPicker';
import { useBookPicker } from '../../../shared/organisms/useBookPicker';
import { StepForm } from '../molecules/StepForm';

interface FirstCryptStepProps {
  onCreate: (crypt: CreateCryptBody) => void;
  onBack: () => void;
  busy: boolean;
}

/** Organism: step 4, search for the book being read and create the first crypt. */
export function FirstCryptStep({ onCreate, onBack, busy }: FirstCryptStepProps) {
  const picker = useBookPicker();
  return (
    <StepForm
      title="Your first crypt"
      onSubmit={() => picker.picked && onCreate(picker.picked)}
      submitLabel="Create crypt"
      submitDisabled={!picker.picked}
      busy={busy}
      onBack={onBack}
    >
      <BookPicker picker={picker} autoFocus />
    </StepForm>
  );
}

import type { AiVendor } from '@crypt/contract';
import { useId, type Dispatch } from 'react';
import { Button } from '../../../shared/atoms/Button';
import { Icon } from '../../../shared/atoms/Icon';
import { Input } from '../../../shared/atoms/Input';
import { Caret } from '../../../shared/atoms/Caret';
import { StepForm } from '../molecules/StepForm';
import type { OnboardingAction, OnboardingState } from '../pages/useOnboardingPage';
import { radioProps } from './radioGroup';

const CHOICES = ['cloud', 'own'] as const;

const VENDORS: { id: AiVendor; name: string; mark: string }[] = [
  { id: 'anthropic', name: 'Anthropic', mark: 'A\\' },
  { id: 'openai', name: 'OpenAI', mark: 'O' },
  { id: 'gemini', name: 'Gemini', mark: 'G' },
  { id: 'opencode', name: 'OpenCode', mark: 'OC' },
  { id: 'deepseek', name: 'DeepSeek', mark: 'DS' },
];
const VENDOR_IDS = VENDORS.map((v) => v.id);

const caption = 'text-xs leading-normal text-ink-quiet';

interface AiStepProps {
  state: OnboardingState;
  dispatch: Dispatch<OnboardingAction>;
  onTest: () => void;
  onContinue: () => void;
  onBack: () => void;
  onSkip: () => void;
  canContinue: boolean;
  busy: boolean;
}

/** Organism: step 2, Crypt Cloud or the reader's own key, tested before Continue. */
export function AiStep({ state, dispatch, onTest, onContinue, onBack, onSkip, canContinue, busy }: AiStepProps) {
  const keyId = useId();
  const { ai, vendor, key, keyTest } = state;
  const selectAi = (value: OnboardingState['ai']) => dispatch({ type: 'ai', value });
  const selectVendor = (value: AiVendor) => dispatch({ type: 'vendor', value });
  const testing = keyTest.status === 'testing';

  return (
    <StepForm
      title="Your AI"
      onSubmit={onContinue}
      submitLabel="Continue"
      submitDisabled={!canContinue || testing}
      busy={busy}
      onBack={onBack}
      onSkip={onSkip}
    >
      <div role="radiogroup" aria-label="AI provider">
        {CHOICES.map((choice) => (
          <button
            key={choice}
            {...radioProps(CHOICES, choice, ai, selectAi)}
            autoFocus={choice === ai}
            className="mb-2 flex h-13 w-full items-center justify-between border border-ink-quiet px-4 text-left aria-checked:border-[1.5px] aria-checked:border-ink aria-checked:bg-surface aria-checked:font-medium"
          >
            <span>{choice === 'cloud' ? 'Crypt Cloud' : 'My own key'}</span>
            {choice === 'cloud' && <span className="text-label text-ink-quiet uppercase">Default</span>}
          </button>
        ))}
      </div>

      {ai === 'cloud' ? (
        <p className={`mt-2 ${caption}`}>Free includes a monthly number of asks. Dictionary lookups are unlimited.</p>
      ) : (
        <div className="mt-4 border-l-[1.5px] border-ink pl-4">
          <div role="radiogroup" aria-label="Provider" className="mb-3 flex gap-2">
            {VENDORS.map(({ id, name, mark }) => (
              <button
                key={id}
                {...radioProps(VENDOR_IDS, id, vendor, selectVendor)}
                aria-label={name}
                title={name}
                className="grid size-12 place-items-center border-[1.5px] border-ink text-label font-medium tracking-normal transition-colors duration-150 hover:bg-surface aria-checked:bg-ink aria-checked:text-paper"
              >
                {mark}
              </button>
            ))}
          </div>

          <div className="flex">
            <label className="sr-only" htmlFor={keyId}>
              API key
            </label>
            <Input
              id={keyId}
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="sk-ant-…"
              value={key}
              onChange={(event) => dispatch({ type: 'key', value: event.target.value })}
              aria-invalid={keyTest.status === 'invalid' || undefined}
              className="flex-1"
            />
            <Button onClick={onTest} aria-busy={testing || undefined} className="border-l-0">
              Test
            </Button>
          </div>

          {keyTest.status === 'testing' && (
            <p role="status" className="mt-2 flex items-center gap-1.5 text-xs leading-normal text-ink-quiet">
              <Caret /> Testing the key…
            </p>
          )}
          {keyTest.status === 'valid' && (
            <p role="status" className="mt-2 flex items-center gap-1.5 text-xs leading-normal">
              <Icon name="check" size={16} /> Key works{keyTest.model && ` · ${keyTest.model}`}
            </p>
          )}
          {keyTest.status === 'invalid' && (
            <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs leading-normal text-accent">
              <Icon name="close" size={16} /> That key was refused. Check it was copied in full.
            </p>
          )}
          {/* A status line's own bottom margin collapses into this one in the prototype: 12px after it, 8px without. */}
          <p className={`${keyTest.status === 'idle' ? 'mt-2' : 'mt-3'} ${caption}`}>
            <Icon name="lock" size={12} /> Encrypted · no local models
          </p>
        </div>
      )}
    </StepForm>
  );
}

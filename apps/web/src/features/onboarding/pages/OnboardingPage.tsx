'use client';

import { useSignedInUser } from '../../../shared/me.api';
import { AiStep } from '../organisms/AiStep';
import { FirstCryptStep } from '../organisms/FirstCryptStep';
import { InstructionsStep } from '../organisms/InstructionsStep';
import { NameStep } from '../organisms/NameStep';
import { OnboardingTemplate } from '../templates/OnboardingTemplate';
import { useOnboardingPage } from './useOnboardingPage';

/** S2: behind the sign-in check; the steps start once the user (and their name, if any) is known. */
export function OnboardingPage() {
  const { user, failed } = useSignedInUser();
  if (failed) return <p>Could not load your account.</p>;
  return user ? <OnboardingSteps name={user.name} /> : null;
}

function OnboardingSteps({ name }: { name: string }) {
  const { state, dispatch, canContinue, busy, next, back, skip, test, create } = useOnboardingPage(name);
  return (
    <OnboardingTemplate step={state.step}>
      {state.step === 1 && (
        <NameStep
          name={state.name}
          onName={(value) => dispatch({ type: 'name', value })}
          onContinue={next}
          canContinue={canContinue}
          busy={busy}
        />
      )}
      {state.step === 2 && (
        <AiStep
          state={state}
          dispatch={dispatch}
          onTest={test}
          onContinue={next}
          onBack={back}
          onSkip={skip}
          canContinue={canContinue}
          busy={busy}
        />
      )}
      {state.step === 3 && (
        <InstructionsStep
          instructions={state.instructions}
          dispatch={dispatch}
          onContinue={next}
          onBack={back}
          onSkip={skip}
          busy={busy}
        />
      )}
      {state.step === 4 && <FirstCryptStep onCreate={create} onBack={back} busy={busy} />}
    </OnboardingTemplate>
  );
}

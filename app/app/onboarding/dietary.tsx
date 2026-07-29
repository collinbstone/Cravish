import { useState } from 'react';
import { useRouter } from 'expo-router';
import { OnboardingScaffold } from '../../components/OnboardingScaffold';
import { SelectableList } from '../../components/SelectableList';
import { storage } from '../../services/storage';
import { DIETARY_PREFERENCES, ONBOARDING_STEPS } from '../../constants';

export default function OnboardingDietaryScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const goNext = async (save: boolean) => {
    await storage.updateProfile({
      dietaryPreferences: save ? selected : [],
      currentOnboardingStep: ONBOARDING_STEPS.goals,
    });
    router.push('/onboarding/goals');
  };

  return (
    <OnboardingScaffold
      step={ONBOARDING_STEPS.dietary}
      title="Do you have any dietary preferences or restrictions?"
      subtitle="Pick as many as apply - we'll keep them in mind. You can change these anytime."
      onPrimary={() => goNext(true)}
      primaryLabel={selected.length > 0 ? 'Continue' : 'None of these'}
      onSkip={() => goNext(false)}
    >
      <SelectableList
        options={DIETARY_PREFERENCES}
        selectedIds={selected}
        onToggle={toggle}
      />
    </OnboardingScaffold>
  );
}

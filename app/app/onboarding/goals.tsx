import { useState } from 'react';
import { useRouter } from 'expo-router';
import { OnboardingScaffold } from '../../components/OnboardingScaffold';
import { SelectableList } from '../../components/SelectableList';
import { storage } from '../../services/storage';
import { NUTRITION_GOALS, ONBOARDING_STEPS } from '../../constants';

export default function OnboardingGoalsScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const goNext = async (save: boolean) => {
    await storage.updateProfile({
      nutritionGoals: save ? selected : [],
      currentOnboardingStep: ONBOARDING_STEPS.aversions,
    });
    router.push('/onboarding/aversions');
  };

  return (
    <OnboardingScaffold
      step={ONBOARDING_STEPS.goals}
      title="Do you have any nutrition goals?"
      subtitle="No pressure - this just helps us lean your suggestions in a helpful direction."
      onPrimary={() => goNext(true)}
      primaryLabel={selected.length > 0 ? 'Continue' : 'Not right now'}
      onSkip={() => goNext(false)}
    >
      <SelectableList
        options={NUTRITION_GOALS}
        selectedIds={selected}
        onToggle={toggle}
      />
    </OnboardingScaffold>
  );
}

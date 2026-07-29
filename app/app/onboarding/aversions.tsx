import { useState } from 'react';
import { useRouter } from 'expo-router';
import { OnboardingScaffold } from '../../components/OnboardingScaffold';
import { SelectableList } from '../../components/SelectableList';
import { storage } from '../../services/storage';
import { COMMON_AVERSIONS, ONBOARDING_STEPS } from '../../constants';
import type { Aversion } from '../../types';

// Text-only options per the product doc - deliberately no emoji here, since
// food imagery is exactly what someone with aversions doesn't want to see.
const AVERSION_OPTIONS = COMMON_AVERSIONS.map((label) => ({
  id: label.toLowerCase().replace(/\s+/g, '-'),
  label,
}));

export default function OnboardingAversionsScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const goNext = async (save: boolean) => {
    setIsSaving(true);
    try {
      const aversions: Aversion[] = save
        ? selected.map((id) => ({
            id,
            label: AVERSION_OPTIONS.find((o) => o.id === id)?.label ?? id,
            intensity: 2,
            isPreset: true,
          }))
        : [];

      await storage.updateProfile({
        aversions,
        currentOnboardingStep: ONBOARDING_STEPS.location,
      });
      router.push('/onboarding/location');
    } catch (error) {
      console.error('Error saving aversions:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <OnboardingScaffold
      step={ONBOARDING_STEPS.aversions}
      title="Do you have any aversions?"
      subtitle="Foods that don't sound good right now. Select as many as you like - we'll steer clear of them."
      onPrimary={() => goNext(true)}
      primaryLabel={isSaving ? 'Saving...' : selected.length > 0 ? 'Continue' : 'None right now'}
      primaryDisabled={isSaving}
      onSkip={() => goNext(false)}
    >
      <SelectableList
        options={AVERSION_OPTIONS}
        selectedIds={selected}
        onToggle={toggle}
      />
    </OnboardingScaffold>
  );
}

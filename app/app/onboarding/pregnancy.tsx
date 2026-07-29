import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingScaffold } from '../../components/OnboardingScaffold';
import { storage } from '../../services/storage';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, ONBOARDING_STEPS } from '../../constants';

export default function OnboardingPregnancyScreen() {
  const router = useRouter();
  const [answer, setAnswer] = useState<boolean | null>(null);

  const handleContinue = async () => {
    const isPregnant = answer === true;

    await storage.updateProfile({
      isPregnant,
      // Clear a stale due date if they switch to "no"
      ...(isPregnant ? {} : { dueDate: undefined }),
      currentOnboardingStep: isPregnant
        ? ONBOARDING_STEPS.dueDate
        : ONBOARDING_STEPS.dietary,
    });

    router.push(isPregnant ? '/onboarding/due-date' : '/onboarding/dietary');
  };

  return (
    <OnboardingScaffold
      step={ONBOARDING_STEPS.pregnancy}
      title="Are you pregnant?"
      subtitle="This helps us tailor what we suggest. Either answer is welcome here."
      onPrimary={handleContinue}
      primaryDisabled={answer === null}
    >
      <View style={styles.options}>
        {[
          { value: true, label: 'Yes' },
          { value: false, label: 'No' },
        ].map((option) => {
          const isSelected = answer === option.value;
          return (
            <TouchableOpacity
              key={option.label}
              style={[styles.option, isSelected && styles.optionSelected]}
              onPress={() => setAnswer(option.value)}
              activeOpacity={0.7}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={option.label}
            >
              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: SPACING.md,
    paddingTop: SPACING.md,
  },
  option: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.neutrals.gray[200],
    backgroundColor: COLORS.white,
    minHeight: 56,
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.mutedTeal}22`,
  },
  optionText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    color: COLORS.neutrals.charcoal,
  },
  optionTextSelected: {
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.primary.darkSlate,
  },
});

import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingScaffold } from '../../components/OnboardingScaffold';
import { DueDateCalendar } from '../../components/DueDateCalendar';
import { storage } from '../../services/storage';
import { gestationalWeeks, formatDueDate } from '../../utils/pregnancy';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, ONBOARDING_STEPS } from '../../constants';

export default function OnboardingDueDateScreen() {
  const router = useRouter();
  const [dueDate, setDueDate] = useState<string | null>(null);

  const weeks = gestationalWeeks(dueDate ?? undefined);

  const goNext = async (saveDate: boolean) => {
    await storage.updateProfile({
      ...(saveDate && dueDate ? { dueDate } : {}),
      currentOnboardingStep: ONBOARDING_STEPS.dietary,
    });
    router.push('/onboarding/dietary');
  };

  return (
    <OnboardingScaffold
      step={ONBOARDING_STEPS.dueDate}
      title="Congratulations! What's your due date?"
      subtitle="We'll use it to keep track of how far along you are."
      onPrimary={() => goNext(true)}
      primaryDisabled={!dueDate}
      onSkip={() => goNext(false)}
      skipLabel="I'd rather not say"
    >
      <DueDateCalendar value={dueDate} onChange={setDueDate} />

      {dueDate && weeks !== null && (
        <View style={styles.summary}>
          <Text style={styles.summaryDate}>{formatDueDate(dueDate)}</Text>
          <Text style={styles.summaryWeeks}>
            That puts you around {weeks} {weeks === 1 ? 'week' : 'weeks'} along
          </Text>
        </View>
      )}
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  summary: {
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: `${COLORS.primary.softBlush}80`,
    borderRadius: RADIUS.lg,
  },
  summaryDate: {
    fontFamily: TYPOGRAPHY.fonts.primary,
    fontSize: TYPOGRAPHY.sizes.lg,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs / 2,
  },
  summaryWeeks: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.gray[600],
  },
});

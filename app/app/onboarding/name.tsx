import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingScaffold } from '../../components/OnboardingScaffold';
import { storage } from '../../services/storage';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, ONBOARDING_STEPS, BRAND } from '../../constants';

export default function OnboardingNameScreen() {
  const router = useRouter();
  const [name, setName] = useState('');

  const handleContinue = async () => {
    await storage.updateProfile({
      name: name.trim() || undefined,
      currentOnboardingStep: ONBOARDING_STEPS.pregnancy,
    });
    router.push('/onboarding/pregnancy');
  };

  return (
    <OnboardingScaffold
      step={ONBOARDING_STEPS.name}
      title={`Welcome to ${BRAND.name}`}
      subtitle="First things first - what should we call you?"
      onPrimary={handleContinue}
      primaryLabel={name.trim() ? 'Continue' : 'Skip for now'}
    >
      <View style={styles.body}>
        <Text style={styles.label}>Your name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="First name is fine"
          placeholderTextColor={COLORS.neutrals.gray[400]}
          autoCapitalize="words"
          autoComplete="given-name"
          returnKeyType="next"
          onSubmitEditing={handleContinue}
          maxLength={40}
        />
        <Text style={styles.hint}>
          We'll use this to say hi. Nothing else.
        </Text>
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingTop: SPACING.md,
  },
  label: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[600],
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    color: COLORS.neutrals.charcoal,
  },
  hint: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.gray[500],
    marginTop: SPACING.sm,
  },
});

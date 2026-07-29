import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { storage } from '../../services/storage';
import { Disclaimer } from '../../components/Disclaimer';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants';

export default function OnboardingDisclaimerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleFinish = async () => {
    await storage.updateProfile({
      hasCompletedOnboarding: true,
    });
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>One last thing</Text>
          <Text style={styles.subtitle}>Please read this important information</Text>
        </View>

        <Disclaimer variant="full" />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(SPACING.lg, insets.bottom) }]}>
        <TouchableOpacity style={styles.finishButton} onPress={handleFinish}>
          <Text style={styles.finishText}>Finish</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  header: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  footer: {
    padding: SPACING.lg,
    paddingBottom: SPACING.lg,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutrals.gray[200],
  },
  finishButton: {
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: 9999,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  finishText: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

import React, { type ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, ONBOARDING_STEPS } from '../constants';

const TOTAL_STEPS = Object.keys(ONBOARDING_STEPS).length;

interface OnboardingScaffoldProps {
  step: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  primaryLabel?: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  /** Omit to hide the skip button entirely. */
  onSkip?: () => void;
  skipLabel?: string;
  /** Content scrolls by default; pass false for full-height children. */
  scrollable?: boolean;
}

/** Shared chrome for onboarding steps: progress, title, body, footer buttons. */
export const OnboardingScaffold: React.FC<OnboardingScaffoldProps> = ({
  step,
  title,
  subtitle,
  children,
  primaryLabel = 'Continue',
  onPrimary,
  primaryDisabled = false,
  onSkip,
  skipLabel = 'Skip for now',
  scrollable = true,
}) => {
  const insets = useSafeAreaInsets();
  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  const body = (
    <>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {children}
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      {scrollable ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {body}
        </ScrollView>
      ) : (
        <View style={[styles.flex, styles.scrollContent]}>{body}</View>
      )}

      <View style={[styles.footer, { paddingBottom: Math.max(SPACING.lg, insets.bottom) }]}>
        {onSkip && (
          <TouchableOpacity
            style={[styles.button, styles.skipButton]}
            onPress={onSkip}
          >
            <Text style={styles.skipButtonText}>{skipLabel}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.button, styles.primaryButton, primaryDisabled && styles.buttonDisabled]}
          onPress={onPrimary}
          disabled={primaryDisabled}
        >
          <Text style={styles.primaryButtonText}>{primaryLabel}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.neutrals.gray[200],
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    marginTop: SPACING.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary.mutedTeal,
    borderRadius: RADIUS.full,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  header: {
    paddingTop: SPACING['2xl'],
    paddingBottom: SPACING.lg,
  },
  title: {
    fontFamily: TYPOGRAPHY.fonts.primary,
    fontSize: TYPOGRAPHY.sizes['2xl'],
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    lineHeight: 24,
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.neutrals.gray[200],
    backgroundColor: COLORS.white,
    gap: SPACING.md,
  },
  button: {
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  skipButton: {
    backgroundColor: COLORS.neutrals.gray[100],
  },
  primaryButton: {
    backgroundColor: COLORS.primary.darkSlate,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary.darkSlate,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  skipButtonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.gray[600],
  },
  primaryButtonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.white,
  },
});

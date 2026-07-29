import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, BRAND } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';

// Landing screen for the password-reset email link. Supabase signs the
// user in with a recovery session; they just choose a new password here.
export default function ResetPasswordScreen() {
  const insets = useSafeAreaInsets();
  const { updatePassword, session } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async () => {
    setErrorMessage(null);
    if (password.length < 8) {
      setErrorMessage('Password needs at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setErrorMessage("Passwords don't match.");
      return;
    }

    setIsBusy(true);
    const result = await updatePassword(password);
    setIsBusy(false);

    if (result.error) {
      setErrorMessage(result.error);
    } else {
      setIsDone(true);
    }
  };

  if (isDone) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.emoji}>✅</Text>
        <Text style={styles.title}>Password updated</Text>
        <Text style={styles.subtitle}>You're signed in and ready to go.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => router.replace('/')}>
          <Text style={styles.primaryButtonText}>Back to {BRAND.name}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // No recovery session (e.g. link expired or opened cold)
  if (!session) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.emoji}>🔗</Text>
        <Text style={styles.title}>Reset link needed</Text>
        <Text style={styles.subtitle}>
          This page only works from the password-reset link we email you. Head
          back to sign-in and tap "Forgot password?".
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/auth/sign-in')}
        >
          <Text style={styles.primaryButtonText}>Go to sign in</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(SPACING['4xl'], insets.top + SPACING.xl) }]}>
      <Text style={styles.title}>Choose a new password</Text>

      {errorMessage && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      <Text style={styles.label}>New password</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        placeholderTextColor={COLORS.neutrals.gray[400]}
        secureTextEntry
        autoComplete="new-password"
        editable={!isBusy}
      />

      <Text style={styles.label}>Confirm password</Text>
      <TextInput
        style={styles.input}
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Same password again"
        placeholderTextColor={COLORS.neutrals.gray[400]}
        secureTextEntry
        autoComplete="new-password"
        editable={!isBusy}
      />

      <TouchableOpacity
        style={[styles.primaryButton, isBusy && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={isBusy}
      >
        {isBusy ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.primaryButtonText}>Update password</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.xl,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 56,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.lg,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
    maxWidth: 320,
  },
  errorCard: {
    padding: SPACING.md,
    backgroundColor: `${COLORS.error}12`,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.error,
    lineHeight: 20,
  },
  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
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
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.md,
  },
  primaryButton: {
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  primaryButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});

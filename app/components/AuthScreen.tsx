import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, BRAND } from '../constants';
import { useAuth, type OAuthProvider } from '../contexts/AuthContext';

interface AuthScreenProps {
  mode: 'sign-in' | 'sign-up';
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ mode }) => {
  const insets = useSafeAreaInsets();
  const {
    isCloudEnabled,
    signInWithEmail,
    signUpWithEmail,
    signInWithProvider,
    resetPassword,
    continueAsGuest,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const isSignUp = mode === 'sign-up';

  const handleEmailSubmit = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password needs at least 8 characters.');
      return;
    }

    setBusy('email');
    const result = isSignUp
      ? await signUpWithEmail(trimmedEmail, password)
      : await signInWithEmail(trimmedEmail, password);
    setBusy(null);

    if (result.error) {
      setErrorMessage(result.error);
      return;
    }

    if (isSignUp) {
      // Depending on project settings, Supabase may require email confirmation.
      setInfoMessage(
        'Account created! If prompted, check your email to confirm, then sign in.'
      );
    } else {
      router.replace('/');
    }
  };

  const handleProvider = async (provider: OAuthProvider) => {
    setErrorMessage(null);
    setBusy(provider);
    const result = await signInWithProvider(provider);
    setBusy(null);
    if (result.error) {
      setErrorMessage(result.error);
    }
    // On success the auth listener updates state; the index gate redirects.
  };

  const handleGuest = async () => {
    await continueAsGuest();
    router.replace('/');
  };

  const handleForgotPassword = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.includes('@')) {
      setErrorMessage('Enter your email above first, then tap "Forgot password?"');
      return;
    }

    setBusy('reset');
    const result = await resetPassword(trimmedEmail);
    setBusy(null);

    if (result.error) {
      setErrorMessage(result.error);
    } else {
      setInfoMessage(
        `Password reset link sent to ${trimmedEmail}. Check your inbox, then follow the link to choose a new password.`
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(SPACING['4xl'], insets.top + SPACING.xl),
            paddingBottom: Math.max(SPACING.xl, insets.bottom),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.brand}>{BRAND.name}</Text>
          <Text style={styles.tagline}>{BRAND.tagline}</Text>
        </View>

        <Text style={styles.title}>
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </Text>

        {!isCloudEnabled && (
          <View style={styles.noticeCard}>
            <Text style={styles.noticeText}>
              Cloud accounts aren't set up yet, so sign-in is unavailable. You
              can continue as a guest — everything stays on this device.
            </Text>
          </View>
        )}

        {errorMessage && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {infoMessage && (
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>{infoMessage}</Text>
          </View>
        )}

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={COLORS.neutrals.gray[400]}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            editable={isCloudEnabled && !busy}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder={isSignUp ? 'At least 8 characters' : 'Your password'}
            placeholderTextColor={COLORS.neutrals.gray[400]}
            secureTextEntry
            autoComplete={isSignUp ? 'new-password' : 'password'}
            editable={isCloudEnabled && !busy}
          />

          <TouchableOpacity
            style={[styles.primaryButton, (!isCloudEnabled || !!busy) && styles.buttonDisabled]}
            onPress={handleEmailSubmit}
            disabled={!isCloudEnabled || !!busy}
          >
            {busy === 'email' ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.primaryButtonText}>
                {isSignUp ? 'Create account' : 'Sign in'}
              </Text>
            )}
          </TouchableOpacity>

          {!isSignUp && (
            <TouchableOpacity
              style={styles.forgotButton}
              onPress={handleForgotPassword}
              disabled={!isCloudEnabled || !!busy}
            >
              {busy === 'reset' ? (
                <ActivityIndicator size="small" color={COLORS.primary.darkSlate} />
              ) : (
                <Text style={styles.forgotButtonText}>Forgot password?</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={[styles.providerButton, (!isCloudEnabled || !!busy) && styles.buttonDisabled]}
          onPress={() => handleProvider('google')}
          disabled={!isCloudEnabled || !!busy}
        >
          {busy === 'google' ? (
            <ActivityIndicator color={COLORS.neutrals.charcoal} />
          ) : (
            <Text style={styles.providerButtonText}>Continue with Google</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.providerButton, (!isCloudEnabled || !!busy) && styles.buttonDisabled]}
          onPress={() => handleProvider('facebook')}
          disabled={!isCloudEnabled || !!busy}
        >
          {busy === 'facebook' ? (
            <ActivityIndicator color={COLORS.neutrals.charcoal} />
          ) : (
            <Text style={styles.providerButtonText}>Continue with Facebook</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.guestButton} onPress={handleGuest} disabled={!!busy}>
          <Text style={styles.guestButtonText}>Continue as guest</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchMode}
          onPress={() =>
            router.replace(isSignUp ? '/auth/sign-in' : '/auth/sign-up')
          }
        >
          <Text style={styles.switchModeText}>
            {isSignUp
              ? 'Already have an account? '
              : "Don't have an account? "}
            <Text style={styles.switchModeLink}>
              {isSignUp ? 'Sign in' : 'Create one'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING['3xl'],
  },
  brand: {
    fontSize: TYPOGRAPHY.sizes['3xl'],
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.primary.darkSlate,
    marginBottom: SPACING.xs,
  },
  tagline: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
  },
  title: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.lg,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  noticeCard: {
    padding: SPACING.md,
    backgroundColor: `${COLORS.primary.mutedTeal}25`,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  noticeText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.primary.darkSlate,
    lineHeight: 20,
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
  infoCard: {
    padding: SPACING.md,
    backgroundColor: `${COLORS.success}12`,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  infoText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.success,
    lineHeight: 20,
  },
  form: {
    marginBottom: SPACING.lg,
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
    alignItems: 'center',
    marginTop: SPACING.xs,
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
  forgotButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    minHeight: 40,
    justifyContent: 'center',
  },
  forgotButtonText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.neutrals.gray[200],
  },
  dividerText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[400],
  },
  providerButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  providerButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
  },
  guestButton: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  guestButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
  },
  switchMode: {
    marginTop: 'auto',
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  switchModeText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
  },
  switchModeLink: {
    color: COLORS.primary.darkSlate,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
});

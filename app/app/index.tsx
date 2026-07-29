import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { storage } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, ONBOARDING_STEPS } from '../constants';

// Resume onboarding where the user left off.
const STEP_ROUTES: Record<number, string> = {
  [ONBOARDING_STEPS.name]: '/onboarding/name',
  [ONBOARDING_STEPS.pregnancy]: '/onboarding/pregnancy',
  [ONBOARDING_STEPS.dueDate]: '/onboarding/due-date',
  [ONBOARDING_STEPS.dietary]: '/onboarding/dietary',
  [ONBOARDING_STEPS.goals]: '/onboarding/goals',
  [ONBOARDING_STEPS.aversions]: '/onboarding/aversions',
  [ONBOARDING_STEPS.location]: '/onboarding/location',
  [ONBOARDING_STEPS.disclaimer]: '/onboarding/disclaimer',
};

function routeForStep(step: number): any {
  return STEP_ROUTES[step] ?? '/onboarding';
}

export default function Index() {
  const router = useRouter();
  const { session, isGuest, isLoading: isAuthLoading, isSyncing } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Wait for auth AND the initial cloud pull - otherwise a returning
    // user's empty local profile routes them into onboarding.
    if (isAuthLoading || isSyncing) return;

    // Not signed in and hasn't chosen guest mode -> auth first.
    if (!session && !isGuest) {
      router.replace('/auth/sign-in');
      setIsLoading(false);
      return;
    }

    checkOnboardingStatus();
  }, [isAuthLoading, isSyncing, session, isGuest]);

  const checkOnboardingStatus = async () => {
    try {
      const profile = await storage.getProfile();

      if (profile?.hasCompletedOnboarding) {
        router.replace('/(tabs)');
      } else if (profile?.currentOnboardingStep !== undefined) {
        router.replace(routeForStep(profile.currentOnboardingStep));
      } else {
        router.replace('/onboarding');
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      router.replace('/onboarding');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || isAuthLoading || isSyncing) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
      </View>
    );
  }

  return null;
}

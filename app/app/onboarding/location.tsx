import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { storage } from '../../services/storage';
import { locationService } from '../../services/location';
import { LocationPicker } from '../../components/LocationPicker';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants';
import type { LocationMode, UserLocation } from '../../types';

export default function OnboardingLocationScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [shouldShowLocation, setShouldShowLocation] = useState(false);

  useEffect(() => {
    checkExistingLocation();
  }, []);

  const checkExistingLocation = async () => {
    try {
      const profile = await storage.getProfile();
      const location = profile?.location;

      // Skip location screen if we already have a location
      if (location) {
        // Check if it's GPS mode with coordinates or manual mode with location
        if ((location.mode === 'gps' && location.coordinates) ||
            (location.mode === 'manual' && location.manualLocation)) {
          // Location already set, complete onboarding and go to main app
          await storage.updateProfile({
            hasCompletedOnboarding: true,
          });
          router.replace('/(tabs)');
          return;
        }
      }

      // No existing location, show the location picker
      setShouldShowLocation(true);
    } catch (error) {
      console.error('Error checking existing location:', error);
      // Show location picker on error
      setShouldShowLocation(true);
    }
  };

  const handleSave = async (mode: LocationMode, manualLocation?: string) => {
    setIsLoading(true);

    try {
      const userLocation = await locationService.getUserLocation(mode, manualLocation);
      await storage.updateProfile({
        location: userLocation,
        hasCompletedOnboarding: true,
      });
      router.replace('/(tabs)');
    } catch (e) {
      console.error('Error saving location:', e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {shouldShowLocation ? (
        <>
          <View style={styles.header}>
            <Text style={styles.title}>Where are you?</Text>
            <Text style={styles.subtitle}>
              We'll use this to find nearby places that match your cravings
            </Text>
          </View>

          <View style={styles.content}>
            <LocationPicker onSave={handleSave} isLoading={isLoading} disabled={isLoading} />
          </View>
        </>
      ) : (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Checking location...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.neutrals.gray[500],
  },
  header: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes['3xl'],
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  content: {
    flex: 1,
  },
});

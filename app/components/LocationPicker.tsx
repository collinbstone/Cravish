import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../constants';
import { locationService } from '../services/location';
import type { LocationMode } from '../types';

interface LocationPickerProps {
  onSave: (mode: LocationMode, manualLocation?: string) => Promise<void>;
  isLoading?: boolean;
  disabled?: boolean;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  onSave,
  isLoading = false,
  disabled = false,
}) => {
  const [mode, setMode] = useState<LocationMode | null>(null);
  const [manualLocation, setManualLocation] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGPS = async () => {
    setError(null);
    setIsGettingLocation(true);

    try {
      const hasPermission = await locationService.requestPermission();

      if (hasPermission) {
        const coordinates = await locationService.getCurrentLocation();
        if (coordinates) {
          await onSave('gps');
        } else {
          setError('Could not get your location. Please try manual entry.');
        }
      } else {
        setError('Location permission denied. Please try manual entry.');
      }
    } catch (e) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleManualSave = async () => {
    setError(null);

    if (!manualLocation.trim()) {
      setError('Please enter a city or ZIP code.');
      return;
    }

    if (!locationService.isValidZipOrCity(manualLocation)) {
      setError('Please enter a valid city name or ZIP code.');
      return;
    }

    await onSave('manual', manualLocation.trim());
  };

  const handleSave = async () => {
    if (mode === 'gps') {
      await handleGPS();
    } else if (mode === 'manual') {
      await handleManualSave();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.options}>
        <TouchableOpacity
          style={[styles.option, mode === 'gps' && styles.optionSelected]}
          onPress={() => setMode('gps')}
          disabled={disabled || isLoading || isGettingLocation}
          activeOpacity={0.7}
        >
          <Text style={styles.optionIcon}>📍</Text>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Use my location</Text>
            <Text style={styles.optionDescription}>
              Allow GPS to find spots near you
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, mode === 'manual' && styles.optionSelected]}
          onPress={() => setMode('manual')}
          disabled={disabled || isLoading || isGettingLocation}
          activeOpacity={0.7}
        >
          <Text style={styles.optionIcon}>✏️</Text>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Enter city or ZIP</Text>
            <Text style={styles.optionDescription}>
              Type your location manually
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {mode === 'manual' && (
        <View style={styles.manualEntry}>
          <TextInput
            style={styles.input}
            placeholder="City or ZIP code"
            placeholderTextColor={COLORS.neutrals.gray[400]}
            value={manualLocation}
            onChangeText={setManualLocation}
            autoCapitalize="words"
            autoCorrect={false}
            editable={!disabled && !isLoading && !isGettingLocation}
            accessible={true}
            accessibilityLabel="Enter city or ZIP code"
          />
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.saveButton,
          (!mode || disabled || isLoading || isGettingLocation) && styles.saveButtonDisabled,
        ]}
        onPress={handleSave}
        disabled={!mode || disabled || isLoading || isGettingLocation}
        activeOpacity={0.8}
        accessible={true}
        accessibilityLabel="Save location preference"
        accessibilityRole="button"
        accessibilityState={{ disabled: !mode || disabled || isLoading || isGettingLocation }}
      >
        {isLoading || isGettingLocation ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.saveButtonText}>Continue</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  options: {
    gap: SPACING.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.neutrals.gray[200],
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  optionSelected: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.darkSlate}08`,
  },
  optionIcon: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    marginRight: SPACING.md,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs / 2,
  },
  optionDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  manualEntry: {
    marginTop: SPACING.lg,
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: TYPOGRAPHY.sizes.md,
    borderWidth: 2,
    borderColor: COLORS.neutrals.gray[200],
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.charcoal,
  },
  errorContainer: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.error + '15',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.error,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  saveButton: {
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    marginTop: SPACING.xl,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.neutrals.gray[300],
    ...Platform.select({
      ios: {
        shadowOpacity: 0,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

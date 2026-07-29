import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useSuggestions } from '../hooks/useSuggestions';
import { SuggestionList } from '../components/SuggestionList';
import { PrimaryButton } from '../components/PrimaryButton';
import { COLORS, SPACING, TYPOGRAPHY, BRAND, CRAVING_VIBES, RADIUS } from '../constants';
import type { CravingVibe } from '../types';

export default function SuggestionsScreen() {
  const insets = useSafeAreaInsets();
  const { vibes, freeText, mealOptions } = useLocalSearchParams<{
    vibes?: string;
    freeText?: string;
    mealOptions?: string;
  }>();
  const [refreshing, setRefreshing] = useState(false);

  const vibeValues = (vibes?.split(',').filter(Boolean) as CravingVibe[]) ?? [];
  const activeVibes = vibeValues.length > 0 ? vibeValues : (['comfort'] as CravingVibe[]);
  const mealOptionValues = mealOptions?.split(',').filter(Boolean) ?? [];

  const vibeInfo = CRAVING_VIBES.find(v => v.id === activeVibes[0]);
  const vibeLabel = activeVibes
    .map((v) => CRAVING_VIBES.find((c) => c.id === v)?.label ?? v)
    .join(' + ');

  const {
    suggestions,
    suggestionStates,
    isLoading,
    error,
    acceptedSuggestions,
    selectDish,
    acceptSuggestion,
    declineSuggestion,
    refresh,
  } = useSuggestions({
    vibes: activeVibes,
    freeText: freeText || undefined,
    mealOptions: mealOptionValues,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Suggestions',
          headerBackTitle: 'Back',
        }}
      />

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.vibeTag}>
            <Text style={styles.vibeEmoji}>{vibeInfo?.emoji}</Text>
            <Text style={styles.vibeLabel}>{vibeLabel} vibes</Text>
          </View>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => router.replace('/(tabs)')}
            accessibilityRole="button"
            accessibilityLabel="Close suggestions"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={22} color={COLORS.neutrals.gray[600]} />
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>
          {freeText ? `"${freeText}"` : 'Here are some ideas'}
        </Text>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={refresh}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.listContainer}>
        <SuggestionList
          suggestions={suggestions}
          acceptedIds={acceptedSuggestions.map((s) => s.id)}
          declinedIds={suggestionStates
            .filter((s) => s.status === 'declined')
            .map((s) => s.suggestion.id)}
          isLoading={isLoading}
          onRefresh={handleRefresh}
          onAccept={acceptSuggestion}
          onDecline={declineSuggestion}
          onChoose={(dish) => selectDish(dish.id)}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(SPACING.lg, insets.bottom) }]}>
        <PrimaryButton
          title="Shuffle for more"
          onPress={handleRefresh}
          disabled={isLoading || refreshing}
          loading={isLoading || refreshing}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  vibeTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  vibeEmoji: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  vibeLabel: {
    fontSize: TYPOGRAPHY.sizes.xl,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.primary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  listContainer: {
    flex: 1,
  },
  errorContainer: {
    padding: SPACING.xl,
    backgroundColor: COLORS.error + '10',
    margin: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.error,
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
  },
  retryText: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  footer: {
    padding: SPACING.lg,
    paddingTop: 0,
    backgroundColor: COLORS.background,
  },
});

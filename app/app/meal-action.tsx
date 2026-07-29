import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS } from '../constants';
import type { DishSuggestion } from '../types';
import { RecipeView } from '../components/RecipeView';
import { PlacesMapView } from '../components/PlacesMapView';
import { DeliveryOptions } from '../components/DeliveryOptions';

type ActionMode = 'choose' | 'recipe' | 'places' | 'delivery';

export default function MealActionScreen() {
  const insets = useSafeAreaInsets();
  const { dish: dishParam } = useLocalSearchParams<{ dish: string }>();
  const [mode, setMode] = useState<ActionMode>('choose');

  const dish: DishSuggestion | null = dishParam ? JSON.parse(dishParam) : null;

  if (!dish) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Oops' }} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🍽️</Text>
          <Text style={styles.errorTitle}>No dish selected</Text>
          <Text style={styles.errorText}>Something went wrong. Let's try again.</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (mode === 'recipe') {
    return <RecipeView dish={dish} onBack={() => setMode('choose')} />;
  }

  if (mode === 'places') {
    return <PlacesMapView dish={dish} onBack={() => setMode('choose')} />;
  }

  if (mode === 'delivery') {
    return <DeliveryOptions dish={dish} onBack={() => setMode('choose')} />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingBottom: Math.max(SPACING.xl, insets.bottom) },
      ]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: 'What sounds good?' }} />

      <View style={styles.header}>
        <Text style={styles.headerEmoji}>🍽️</Text>
        <Text style={styles.dishName}>{dish.name}</Text>
        <Text style={styles.dishDescription}>{dish.description}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{dish.category}</Text>
        </View>
      </View>

      <View style={styles.optionsContainer}>
        <Text style={styles.optionsLabel}>How would you like to enjoy it?</Text>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => setMode('recipe')}
          activeOpacity={0.8}
        >
          <View style={styles.optionIconContainer}>
            <Text style={styles.optionIcon}>👩‍🍳</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Make it at home</Text>
            <Text style={styles.optionDescription}>
              Get a recipe and cooking instructions
            </Text>
          </View>
          <Text style={styles.chevron}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => setMode('places')}
          activeOpacity={0.8}
        >
          <View style={[styles.optionIconContainer, styles.optionIconContainerAlt]}>
            <Text style={styles.optionIcon}>🗺️</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Find nearby spots</Text>
            <Text style={styles.optionDescription}>
              See restaurants on a map
            </Text>
          </View>
          <Text style={styles.chevron}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => setMode('delivery')}
          activeOpacity={0.8}
        >
          <View style={[styles.optionIconContainer, styles.optionIconContainerDelivery]}>
            <Text style={styles.optionIcon}>🛵</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Get it delivered</Text>
            <Text style={styles.optionDescription}>
              Order on DoorDash or Uber Eats
            </Text>
          </View>
          <Text style={styles.chevron}>→</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
        <Text style={styles.cancelText}>Choose something else</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    padding: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  headerEmoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  dishName: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.primary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    letterSpacing: -0.3,
  },
  dishDescription: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.md,
    lineHeight: 24,
    paddingHorizontal: SPACING.lg,
  },
  categoryBadge: {
    backgroundColor: `${COLORS.primary.darkSlate}15`,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.lg,
  },
  categoryText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  optionsContainer: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  optionsLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    gap: SPACING.md,
  },
  optionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.lg,
    backgroundColor: `${COLORS.primary.darkSlate}10`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionIconContainerAlt: {
    backgroundColor: `${COLORS.success}10`,
  },
  optionIconContainerDelivery: {
    backgroundColor: `${COLORS.primary.burntRose}15`,
  },
  optionIcon: {
    fontSize: 28,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs,
  },
  optionDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  chevron: {
    fontSize: TYPOGRAPHY.sizes.lg,
    color: COLORS.neutrals.gray[400],
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  cancelButton: {
    marginTop: 'auto',
    padding: SPACING.lg,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  errorTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.primary,
    marginBottom: SPACING.sm,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  backButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
  },
  backButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS } from '../constants';
import type { DishSuggestion } from '../types';
import {
  RESTAURANT_PROVIDERS,
  GROCERY_PROVIDER,
  openDeliverySearch,
  type DeliveryProvider,
} from '../services/delivery';

interface DeliveryOptionsProps {
  dish: DishSuggestion;
  onBack: () => void;
}

export const DeliveryOptions: React.FC<DeliveryOptionsProps> = ({ dish, onBack }) => {
  const insets = useSafeAreaInsets();
  const [openingProvider, setOpeningProvider] = useState<DeliveryProvider | null>(null);

  const handleOpen = async (provider: DeliveryProvider) => {
    setOpeningProvider(provider);
    const ok = await openDeliverySearch(provider, dish.name);
    setOpeningProvider(null);
    if (!ok) {
      const message = "Couldn't open the delivery app. Please try again.";
      if (Platform.OS === 'web') {
        console.error(message);
      } else {
        Alert.alert('Oops', message);
      }
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingBottom: Math.max(SPACING.xl, insets.bottom) },
      ]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen
        options={{
          title: 'Get it delivered',
          headerLeft: () => (
            <TouchableOpacity onPress={onBack} style={styles.navButton}>
              <Text style={styles.navButtonText}>← Back</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.header}>
        <Text style={styles.headerEmoji}>🛵</Text>
        <Text style={styles.dishName}>{dish.name}</Text>
        <Text style={styles.headerSubtitle}>
          Pick an app to search for "{dish.name}" near you
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Restaurant delivery</Text>
        {RESTAURANT_PROVIDERS.map((provider) => (
          <TouchableOpacity
            key={provider.id}
            style={[
              styles.providerCard,
              openingProvider === provider.id && styles.providerCardOpening,
            ]}
            onPress={() => handleOpen(provider.id)}
            activeOpacity={0.8}
          >
            <View style={styles.providerIconContainer}>
              <Text style={styles.providerIcon}>{provider.emoji}</Text>
            </View>
            <View style={styles.providerContent}>
              <Text style={styles.providerTitle}>{provider.label}</Text>
              <Text style={styles.providerDescription}>{provider.description}</Text>
            </View>
            <Text style={styles.chevron}>↗</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionLabel}>Groceries to make it</Text>
        <TouchableOpacity
          style={[
            styles.providerCard,
            openingProvider === GROCERY_PROVIDER.id && styles.providerCardOpening,
          ]}
          onPress={() => handleOpen(GROCERY_PROVIDER.id)}
          activeOpacity={0.8}
        >
          <View style={[styles.providerIconContainer, styles.providerIconContainerAlt]}>
            <Text style={styles.providerIcon}>{GROCERY_PROVIDER.emoji}</Text>
          </View>
          <View style={styles.providerContent}>
            <Text style={styles.providerTitle}>{GROCERY_PROVIDER.label}</Text>
            <Text style={styles.providerDescription}>{GROCERY_PROVIDER.description}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.note}>
        <Text style={styles.noteText}>
          You'll browse, order, and pay in the delivery app. Crāvish just points you in the right
          direction.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    flexGrow: 1,
  },
  navButton: {
    paddingHorizontal: SPACING.md,
  },
  navButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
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
  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.lg,
  },
  section: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  sectionLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    gap: SPACING.md,
  },
  providerCardOpening: {
    opacity: 0.6,
  },
  providerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.lg,
    backgroundColor: `${COLORS.primary.burntRose}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerIconContainerAlt: {
    backgroundColor: `${COLORS.success}10`,
  },
  providerIcon: {
    fontSize: 28,
  },
  providerContent: {
    flex: 1,
  },
  providerTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs,
  },
  providerDescription: {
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
  note: {
    marginTop: 'auto',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.neutrals.gray[100],
    borderRadius: RADIUS.md,
  },
  noteText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    lineHeight: 20,
  },
});

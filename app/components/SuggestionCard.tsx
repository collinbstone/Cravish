import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../constants';
import { PlacesList } from './PlacesList';
import { usePlaces } from '../hooks/usePlaces';
import type { DishSuggestion } from '../types';

interface SuggestionCardProps {
  dish: DishSuggestion;
  selected: boolean;
  onPress: () => void;
  onHide: () => void;
  showPlaces?: boolean;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({
  dish,
  selected,
  onPress,
  onHide,
  showPlaces = false,
}) => {
  const { places, isLoading, hasLocation } = usePlaces({
    dish,
    enabled: showPlaces,
  });
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.8}
      accessible={true}
      accessibilityLabel={`${dish.name}, ${dish.description}`}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      testID={`suggestion-card-${dish.id}`}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, selected && styles.nameSelected]}>
            {dish.name}
          </Text>
          <View style={[
            styles.categoryBadge,
            selected && styles.categoryBadgeSelected
          ]}>
            <Text style={[
              styles.categoryText,
              selected && styles.categoryTextSelected
            ]}>
              {dish.category}
            </Text>
          </View>
        </View>
        <Text style={[styles.description, selected && styles.descriptionSelected]}>
          {dish.description}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.hideButton}
        onPress={onHide}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessible={true}
        accessibilityLabel={`Hide suggestions like ${dish.name}`}
        accessibilityRole="button"
        accessibilityHint="Create an aversion to hide similar suggestions"
      >
        <Text style={styles.hideButtonText}>Hide stuff like this</Text>
      </TouchableOpacity>

      {showPlaces && hasLocation && (
        <PlacesList places={places} isLoading={isLoading} dishName={dish.name} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  selected: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.darkSlate}08`,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary.darkSlate,
        shadowOpacity: 0.12,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 3,
      },
    }),
  },
  content: {
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  name: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginRight: SPACING.sm,
  },
  nameSelected: {
    color: COLORS.primary.darkSlate,
  },
  categoryBadge: {
    backgroundColor: COLORS.neutrals.gray[100],
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
  },
  categoryBadgeSelected: {
    backgroundColor: `${COLORS.primary.darkSlate}20`,
  },
  categoryText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryTextSelected: {
    color: COLORS.primary.darkSlate,
  },
  description: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    lineHeight: 22,
  },
  descriptionSelected: {
    color: COLORS.neutrals.charcoal,
  },
  hideButton: {
    alignSelf: 'flex-start',
    paddingTop: SPACING.xs,
  },
  hideButtonText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[400],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

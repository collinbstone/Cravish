import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import type { Aversion, Craving } from '../types';

export interface FoodPillProps {
  /** The food item (aversion or craving) to display */
  item: Aversion | Craving;
  /** Called when the pill is pressed */
  onPress?: () => void;
  /** Called when the pill's delete button is pressed (only shown when provided) */
  onDelete?: () => void;
  /** Visual variant of the pill */
  variant?: 'default' | 'compact' | 'outlined';
  /** Whether to show the intensity indicator dot (only for aversions) */
  showIntensity?: boolean;
  /** Additional styles for the container */
  style?: any;
}

/**
 * A centralized, reusable pill component for displaying food items.
 *
 * Features:
 * - Consistent emoji display
 * - Display name (label) rendering
 * - Optional delete action
 * - Intensity indicator dot (for aversions)
 * - Multiple visual variants
 */
export function FoodPill({
  item,
  onPress,
  onDelete,
  variant = 'default',
  showIntensity = true,
  style,
}: FoodPillProps) {
  const Container = onPress ? TouchableOpacity : View;

  // Type guard to check if item has intensity (Aversion)
  const hasIntensity = (item: Aversion | Craving): item is Aversion => {
    return 'intensity' in item;
  };

  const getIntensityColor = () => {
    if (!hasIntensity(item)) return COLORS.neutrals.gray[400];
    switch (item.intensity) {
      case 1:
        return COLORS.neutrals.gray[400];
      case 2:
        return COLORS.secondary.pink;
      case 3:
        return COLORS.error;
      default:
        return COLORS.neutrals.gray[400];
    }
  };

  const containerStyles = [
    styles.container,
    variant === 'compact' && styles.compactContainer,
    variant === 'outlined' && styles.outlinedContainer,
    onPress && styles.pressable,
    style,
  ];

  return (
    <Container style={containerStyles} onPress={onPress} activeOpacity={0.7}>
      {item.emoji && (
        <Text style={[styles.emoji, variant === 'compact' && styles.compactEmoji]}>
          {item.emoji}
        </Text>
      )}
      <Text style={[styles.name, variant === 'compact' && styles.compactName]}>
        {item.label}
      </Text>
      {showIntensity && hasIntensity(item) && (
        <View
          style={[
            styles.intensityDot,
            { backgroundColor: getIntensityColor() },
          ]}
        />
      )}
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Text style={styles.deleteIcon}>×</Text>
        </TouchableOpacity>
      )}
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.neutrals.gray[100],
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 9999,
    gap: SPACING.xs,
  },
  compactContainer: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  outlinedContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[300],
  },
  pressable: {
    opacity: 1,
  },
  emoji: {
    fontSize: 16,
  },
  compactEmoji: {
    fontSize: 14,
  },
  name: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.charcoal,
  },
  compactName: {
    fontSize: TYPOGRAPHY.sizes.xs,
  },
  intensityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: SPACING.xs,
  },
  deleteButton: {
    marginLeft: SPACING.xs,
    padding: 2,
  },
  deleteIcon: {
    fontSize: 16,
    color: COLORS.neutrals.gray[400],
    fontWeight: TYPOGRAPHY.weights.bold,
    lineHeight: 16,
  },
});

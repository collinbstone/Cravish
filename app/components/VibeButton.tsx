import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../constants';

interface VibeButtonProps {
  id: string;
  label: string;
  emoji: string;
  selected: boolean;
  onPress: (id: string) => void;
}

export const VibeButton: React.FC<VibeButtonProps> = ({
  id,
  label,
  emoji,
  selected,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, selected ? styles.selected : styles.unselected]}
      onPress={() => onPress(id)}
      activeOpacity={0.8}
      accessible={true}
      accessibilityLabel={`${label} vibe`}
      accessibilityState={{ selected }}
      accessibilityRole="radio"
      testID={`vibe-button-${id}`}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    minHeight: 80,
    minWidth: 100,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  selected: {
    backgroundColor: COLORS.primary.darkSlate,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary.darkSlate,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  unselected: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
  },
  emoji: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
  },
  labelSelected: {
    color: COLORS.white,
  },
  labelUnselected: {
    color: COLORS.neutrals.charcoal,
  },
});

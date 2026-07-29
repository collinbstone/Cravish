import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';

interface AversionToggleProps {
  label: string;
  emoji?: string;
  selected: boolean;
  onPress: () => void;
}

export function AversionToggle({ label, emoji, selected, onPress }: AversionToggleProps) {
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.selectedContainer]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={[styles.checkbox, selected && styles.selectedCheckbox]}>
          {selected && <View style={styles.checkmark} />}
        </View>
        {emoji && <Text style={styles.emoji}>{emoji}</Text>}
        <Text style={[styles.label, selected && styles.selectedLabel]}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    marginBottom: SPACING.sm,
  },
  selectedContainer: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.darkSlate}08`,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderColor: COLORS.neutrals.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  selectedCheckbox: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: COLORS.primary.darkSlate,
  },
  checkmark: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: COLORS.white,
  },
  label: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.charcoal,
  },
  selectedLabel: {
    color: COLORS.neutrals.charcoal,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  emoji: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
});

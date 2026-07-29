import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants';

export interface SelectableOption {
  id: string;
  label: string;
}

interface SelectableListProps {
  options: readonly SelectableOption[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  /** Optional cap; rows beyond it disable instead of hiding. */
  maxSelections?: number;
}

/**
 * Clean-line multi-select list - text only, no emoji, no boxes.
 * Rows are full-width and thumb-friendly per the mobile-first spec.
 */
export const SelectableList: React.FC<SelectableListProps> = ({
  options,
  selectedIds,
  onToggle,
  maxSelections,
}) => {
  const atCap =
    maxSelections !== undefined && selectedIds.length >= maxSelections;

  return (
    <View style={styles.list}>
      {options.map((option) => {
        const isSelected = selectedIds.includes(option.id);
        const isDisabled = !isSelected && atCap;

        return (
          <TouchableOpacity
            key={option.id}
            style={[styles.row, isDisabled && styles.rowDisabled]}
            onPress={() => onToggle(option.id)}
            disabled={isDisabled}
            activeOpacity={0.6}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected, disabled: isDisabled }}
            accessibilityLabel={option.label}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>
              {option.label}
            </Text>
            <View style={[styles.check, isSelected && styles.checkSelected]}>
              {isSelected && <Check size={14} color={COLORS.white} strokeWidth={3} />}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.neutrals.gray[200],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.neutrals.gray[200],
    minHeight: 56,
  },
  rowDisabled: {
    opacity: 0.35,
  },
  label: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.charcoal,
  },
  labelSelected: {
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.primary.darkSlate,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.neutrals.gray[300],
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkSelected: {
    backgroundColor: COLORS.primary.darkSlate,
    borderColor: COLORS.primary.darkSlate,
  },
});

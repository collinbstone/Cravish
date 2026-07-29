import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SelectableList } from './SelectableList';
import { CRAVING_VIBES, MAX_VIBE_SELECTIONS, COLORS, TYPOGRAPHY, SPACING } from '../constants';
import type { CravingVibe } from '../types';

interface VibePickerProps {
  selectedVibes: CravingVibe[];
  onToggleVibe: (vibe: CravingVibe) => void;
}

const VIBE_OPTIONS = CRAVING_VIBES.map((vibe) => ({
  id: vibe.id,
  label: `${vibe.emoji}  ${vibe.label}`,
}));

/** Clean-line multi-select list, capped at MAX_VIBE_SELECTIONS. */
export const VibePicker: React.FC<VibePickerProps> = ({
  selectedVibes,
  onToggleVibe,
}) => {
  const atCap = selectedVibes.length >= MAX_VIBE_SELECTIONS;

  return (
    <View testID="vibe-picker">
      <SelectableList
        options={VIBE_OPTIONS}
        selectedIds={selectedVibes}
        onToggle={(id) => onToggleVibe(id as CravingVibe)}
        maxSelections={MAX_VIBE_SELECTIONS}
      />
      <Text style={styles.hint}>
        {atCap
          ? `That's ${MAX_VIBE_SELECTIONS} - unpick one to swap`
          : `Pick up to ${MAX_VIBE_SELECTIONS}`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  hint: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.neutrals.gray[500],
    marginTop: SPACING.sm,
  },
});

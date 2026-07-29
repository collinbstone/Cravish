import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Keyboard,
  ScrollView,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import { IntensityIndicator } from './IntensityIndicator';
import { IngredientPicker } from './IngredientPicker';
import { MealDBIngredient } from '../services/mealdb';

interface AddAversionSheetProps {
  visible: boolean;
  initialLabel?: string;
  initialIntensity?: 1 | 2 | 3;
  onSave: (label: string, intensity: 1 | 2 | 3) => void;
  onCancel: () => void;
}

export function AddAversionSheet({
  visible,
  initialLabel = '',
  initialIntensity = 2,
  onSave,
  onCancel,
}: AddAversionSheetProps) {
  const [selectedIngredient, setSelectedIngredient] = useState<string>(initialLabel);
  const [intensity, setIntensity] = useState<1 | 2 | 3>(initialIntensity);

  const handleIngredientToggle = (ingredient: MealDBIngredient) => {
    // Toggle selection - if already selected, deselect; otherwise select
    if (selectedIngredient === ingredient.strIngredient) {
      setSelectedIngredient('');
    } else {
      setSelectedIngredient(ingredient.strIngredient);
    }
  };

  const handleSave = () => {
    if (!selectedIngredient) {
      return;
    }

    onSave(selectedIngredient, intensity);
    setSelectedIngredient('');
    setIntensity(2);
    Keyboard.dismiss();
  };

  const handleCancel = () => {
    setSelectedIngredient('');
    setIntensity(2);
    onCancel();
    Keyboard.dismiss();
  };

  const handleIntensitySelect = (value: 1 | 2 | 3) => {
    setIntensity(value);
  };

  // Create a Set with the currently selected ingredient for the picker
  const selectedSet = selectedIngredient ? new Set([selectedIngredient]) : new Set<string>();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.handle} />
          <Text style={styles.title}>
            {initialLabel ? 'Edit aversion' : 'Add aversion'}
          </Text>

          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.subtitle}>
              Search and select an ingredient from TheMealDB
            </Text>

            <View style={styles.pickerContainer}>
              <IngredientPicker
                selectedIds={selectedSet}
                onToggle={handleIngredientToggle}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>How strongly do you dislike it?</Text>
              <View style={styles.intensityOptions}>
                {([
                  { value: 1, label: 'Mild', emoji: '😕' },
                  { value: 2, label: 'Moderate', emoji: '😣' },
                  { value: 3, label: 'Strong', emoji: '🤢' },
                ] as const).map(({ value, label: intensityLabel, emoji }) => (
                  <TouchableOpacity
                    key={value}
                    style={[
                      styles.intensityButton,
                      intensity === value && styles.intensityButtonSelected,
                    ]}
                    onPress={() => handleIntensitySelect(value)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.intensityContent}>
                      <Text style={styles.emoji}>{emoji}</Text>
                      <Text
                        style={[
                          styles.intensityLabel,
                          intensity === value && styles.intensityLabelSelected,
                        ]}
                      >
                        {intensityLabel}
                      </Text>
                    </View>
                    <IntensityIndicator intensity={value} size="small" />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonText, styles.cancelButtonText]}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.saveButton,
                !selectedIngredient && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              activeOpacity={0.7}
              disabled={!selectedIngredient}
            >
              <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS['2xl'],
    borderTopRightRadius: RADIUS['2xl'],
    padding: SPACING.xl,
    paddingBottom: Platform.OS === 'ios' ? SPACING['4xl'] : SPACING.xl,
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.neutrals.gray[300],
    borderRadius: RADIUS.full,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  scrollContent: {
    maxHeight: 450,
  },
  title: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.gray[500],
    marginBottom: SPACING.md,
  },
  pickerContainer: {
    minHeight: 200,
    maxHeight: 280,
    marginBottom: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.sm,
  },
  intensityOptions: {
    gap: SPACING.sm,
  },
  intensityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.neutrals.gray[100],
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  intensityButtonSelected: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.darkSlate}10`,
  },
  intensityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  emoji: {
    fontSize: 24,
  },
  intensityLabel: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[600],
  },
  intensityLabelSelected: {
    color: COLORS.neutrals.charcoal,
    fontWeight: TYPOGRAPHY.weights.semibold,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  button: {
    flex: 1,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.neutrals.gray[100],
  },
  saveButton: {
    backgroundColor: COLORS.primary.darkSlate,
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.neutrals.gray[300],
  },
  buttonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
  },
  cancelButtonText: {
    color: COLORS.neutrals.charcoal,
  },
  saveButtonText: {
    color: COLORS.white,
  },
});

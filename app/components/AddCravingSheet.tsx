import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Keyboard,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import { IngredientPicker } from './IngredientPicker';
import { MealDBIngredient } from '../services/mealdb';

interface AddCravingSheetProps {
  visible: boolean;
  initialLabel?: string;
  onSave: (label: string) => void;
  onCancel: () => void;
}

export function AddCravingSheet({
  visible,
  initialLabel = '',
  onSave,
  onCancel,
}: AddCravingSheetProps) {
  const [selectedIngredient, setSelectedIngredient] = useState<string>(initialLabel);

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

    onSave(selectedIngredient);
    setSelectedIngredient('');
    Keyboard.dismiss();
  };

  const handleCancel = () => {
    setSelectedIngredient('');
    onCancel();
    Keyboard.dismiss();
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
            {initialLabel ? 'Edit craving' : 'Add craving'}
          </Text>

          <Text style={styles.subtitle}>
            Search and select an ingredient from TheMealDB
          </Text>

          <View style={styles.pickerContainer}>
            <IngredientPicker
              selectedIds={selectedSet}
              onToggle={handleIngredientToggle}
            />
          </View>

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
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.neutrals.gray[300],
    borderRadius: RADIUS.full,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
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
    marginBottom: SPACING.lg,
  },
  pickerContainer: {
    flex: 1,
    minHeight: 300,
    maxHeight: 400,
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

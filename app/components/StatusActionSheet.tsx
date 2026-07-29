import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import type { HistoryStatus } from '../types';

interface StatusActionSheetProps {
  visible: boolean;
  entryId: string;
  entryName: string;
  onSelectStatus: (id: string, status: HistoryStatus) => void;
  onDismiss: () => void;
}

export function StatusActionSheet({
  visible,
  entryId,
  entryName,
  onSelectStatus,
  onDismiss,
}: StatusActionSheetProps) {
  const handleStatusSelect = (status: HistoryStatus) => {
    onSelectStatus(entryId, status);
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onDismiss}
      >
        <TouchableOpacity
          style={styles.container}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={styles.title}>Did you eat this?</Text>
          <Text style={styles.entryName}>{entryName}</Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.ateButton]}
              onPress={() => handleStatusSelect('ate')}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonText, styles.ateButtonText]}>
                ✓ I ate this
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.skippedButton]}
              onPress={() => handleStatusSelect('skipped')}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonText, styles.skippedButtonText]}>
                ✗ I didn't eat this
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onDismiss}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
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
    padding: SPACING['2xl'],
    paddingBottom: Platform.OS === 'ios' ? 34 : SPACING['2xl'],
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  title: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  entryName: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[600],
    marginBottom: SPACING['2xl'],
    textAlign: 'center',
    fontStyle: 'italic',
  },
  buttonContainer: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  button: {
    width: '100%',
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  ateButton: {
    backgroundColor: COLORS.success,
  },
  skippedButton: {
    backgroundColor: COLORS.neutrals.gray[400],
  },
  buttonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold,
  },
  ateButtonText: {
    color: COLORS.white,
  },
  skippedButtonText: {
    color: COLORS.white,
  },
  cancelButton: {
    width: '100%',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    backgroundColor: COLORS.neutrals.gray[100],
  },
  cancelButtonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.charcoal,
  },
});

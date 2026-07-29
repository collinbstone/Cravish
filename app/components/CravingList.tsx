import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import type { Craving } from '../types';

interface CravingListProps {
  cravings: Craving[];
  onEdit: (craving: Craving) => void;
  onDelete: (id: string) => void;
}

export function CravingList({ cravings, onEdit, onDelete }: CravingListProps) {
  if (cravings.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🍕</Text>
        <Text style={styles.emptyTitle}>No cravings yet</Text>
        <Text style={styles.emptyText}>
          Add foods you're craving right now
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {cravings.map((craving) => (
        <View key={craving.id} style={styles.item}>
          <TouchableOpacity
            style={styles.itemContent}
            onPress={() => onEdit(craving)}
            activeOpacity={0.7}
          >
            <View style={styles.labelRow}>
              {craving.emoji && <Text style={styles.emoji}>{craving.emoji}</Text>}
              <Text style={styles.label}>{craving.label}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete(craving.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.deleteIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['4xl'],
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 18,
    marginRight: SPACING.sm,
  },
  label: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.charcoal,
  },
  deleteButton: {
    marginLeft: SPACING.md,
    padding: SPACING.sm,
  },
  deleteIcon: {
    fontSize: 20,
    color: COLORS.neutrals.gray[400],
    fontWeight: TYPOGRAPHY.weights.bold,
  },
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import { IntensityIndicator } from './IntensityIndicator';
import type { Aversion } from '../types';

interface AversionListProps {
  aversions: Aversion[];
  onEdit: (aversion: Aversion) => void;
  onDelete: (id: string) => void;
}

export function AversionList({ aversions, onEdit, onDelete }: AversionListProps) {
  if (aversions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🌱</Text>
        <Text style={styles.emptyTitle}>No aversions yet</Text>
        <Text style={styles.emptyText}>
          Add foods that don't sound good right now
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {aversions.map((aversion) => (
        <View key={aversion.id} style={styles.item}>
          <TouchableOpacity
            style={styles.itemContent}
            onPress={() => onEdit(aversion)}
            activeOpacity={0.7}
          >
            <View style={styles.textContainer}>
              <View style={styles.labelRow}>
                {aversion.emoji && <Text style={styles.emoji}>{aversion.emoji}</Text>}
                <Text style={styles.label}>{aversion.label}</Text>
              </View>
              {aversion.isInferred && (
                <Text style={styles.inferredLabel}>Inferred</Text>
              )}
            </View>
            <IntensityIndicator intensity={aversion.intensity} size="small" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDelete(aversion.id)}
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
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs / 2,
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
  inferredLabel: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.secondary.pink,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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

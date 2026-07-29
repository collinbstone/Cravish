import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, CRAVING_VIBES } from '../constants';
import type { CravingHistoryEntry, HistoryStatus } from '../types';

interface HistoryCardProps {
  entry: CravingHistoryEntry;
  onPress: (entry: CravingHistoryEntry) => void;
  onLongPress: (entry: CravingHistoryEntry) => void;
}

const StatusBadge = ({ status }: { status: HistoryStatus }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'ate':
        return {
          backgroundColor: `${COLORS.success}15`,
          borderColor: COLORS.success,
          icon: '✓',
          label: 'Ate it',
        };
      case 'skipped':
        return {
          backgroundColor: `${COLORS.neutrals.gray[400]}15`,
          borderColor: COLORS.neutrals.gray[400],
          icon: '✗',
          label: "Didn't eat",
        };
      case 'decided':
      default:
        return {
          backgroundColor: `${COLORS.primary.darkSlate}15`,
          borderColor: COLORS.primary.darkSlate,
          icon: '✓',
          label: 'Decided',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <View
      style={[
        styles.statusBadge,
        { backgroundColor: config.backgroundColor, borderColor: config.borderColor },
      ]}
    >
      <Text style={styles.statusIcon}>{config.icon}</Text>
      <Text
        style={[
          styles.statusLabel,
          { color: config.borderColor },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
};

export const HistoryCard: React.FC<HistoryCardProps> = ({
  entry,
  onPress,
  onLongPress,
}) => {
  const vibe = CRAVING_VIBES.find((v) => v.id === entry.vibe);

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours < 24) {
      const hours = Math.floor(diffHours);
      if (hours === 0) return 'Just now';
      if (hours === 1) return '1 hour ago';
      return `${hours} hours ago`;
    }

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(entry)}
      onLongPress={() => onLongPress(entry)}
      activeOpacity={0.7}
      accessible={true}
      accessibilityLabel={`${entry.selectedDish}, ${vibe?.label} vibes, ${entry.status}`}
      accessibilityRole="button"
      accessibilityHint="Tap to update status, long press to delete"
    >
      <View style={styles.header}>
        <View style={styles.timestampContainer}>
          <Text style={styles.timestamp}>{formatTimestamp(entry.timestamp)}</Text>
        </View>
        <StatusBadge status={entry.status} />
      </View>

      <View style={styles.content}>
        <Text style={styles.dishName} numberOfLines={2}>
          {entry.selectedDish}
        </Text>

        {entry.freeText && (
          <Text style={styles.freeText} numberOfLines={1}>
            "{entry.freeText}"
          </Text>
        )}

        <View style={styles.vibeContainer}>
          <Text style={styles.vibeEmoji}>{vibe?.emoji}</Text>
          <Text style={styles.vibeLabel}>{vibe?.label}</Text>
        </View>
      </View>

      <View style={styles.hintText}>
        <Text style={styles.hint}>Tap to update • Long press to delete</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  timestampContainer: {
    flex: 1,
  },
  timestamp: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 9999,
    borderWidth: 1,
  },
  statusIcon: {
    fontSize: TYPOGRAPHY.sizes.xs,
    marginRight: 4,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  statusLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.semibold,
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  content: {
    marginBottom: SPACING.md,
  },
  dishName: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs,
    lineHeight: 26,
  },
  freeText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    fontStyle: 'italic',
    marginBottom: SPACING.sm,
  },
  vibeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.neutrals.gray[100],
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
  },
  vibeEmoji: {
    fontSize: TYPOGRAPHY.sizes.md,
    marginRight: SPACING.xs,
  },
  vibeLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  hintText: {
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutrals.gray[100],
  },
  hint: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[400],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
  },
});

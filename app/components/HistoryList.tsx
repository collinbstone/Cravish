import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ListRenderItemInfo,
} from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants';
import { HistoryCard } from './HistoryCard';
import type { CravingHistoryEntry } from '../types';

interface HistoryListProps {
  history: CravingHistoryEntry[];
  isLoading: boolean;
  onRefresh: () => void;
  onEntryPress: (entry: CravingHistoryEntry) => void;
  onEntryLongPress: (entry: CravingHistoryEntry) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  history,
  isLoading,
  onRefresh,
  onEntryPress,
  onEntryLongPress,
}) => {
  const renderItem = ({ item }: ListRenderItemInfo<CravingHistoryEntry>) => (
    <HistoryCard
      entry={item}
      onPress={onEntryPress}
      onLongPress={onEntryLongPress}
    />
  );

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>🍽️</Text>
      <Text style={styles.emptyTitle}>No cravings logged yet</Text>
      <Text style={styles.emptyText}>
        Next time something sounds amazing (or just okay), we'll remember it here.
      </Text>
    </View>
  );

  return (
    <FlatList
      data={history}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={[styles.listContent, history.length === 0 && styles.emptyListContent]}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={onRefresh}
          tintColor={COLORS.primary.darkSlate}
          colors={[COLORS.primary.darkSlate]}
        />
      }
      ListEmptyComponent={<EmptyState />}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: SPACING.xl,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    marginTop: SPACING['2xl'],
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.xl,
  },
});

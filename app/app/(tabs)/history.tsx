import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { useHistory } from '../../hooks/useHistory';
import { HistoryList } from '../../components/HistoryList';
import { StatusActionSheet } from '../../components/StatusActionSheet';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, CRAVING_VIBES, BRAND } from '../../constants';
import type { CravingHistoryEntry, HistoryStatus } from '../../types';

const VibeFilterChip = ({
  vibe,
  isSelected,
  onPress,
}: {
  vibe: (typeof CRAVING_VIBES)[number] | { id: 'all'; label: 'All'; emoji: '📋' };
  isSelected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    style={[styles.chip, isSelected && styles.chipSelected]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[styles.chipEmoji, isSelected && styles.chipEmojiSelected]}>
      {vibe.emoji}
    </Text>
    <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>
      {vibe.label}
    </Text>
  </TouchableOpacity>
);

export default function HistoryScreen() {
  const {
    history,
    isLoading,
    updateStatus,
    deleteEntry,
    refresh,
    filterByVibe,
    currentFilter,
  } = useHistory();

  const [selectedEntry, setSelectedEntry] = useState<CravingHistoryEntry | null>(null);
  const [showStatusSheet, setShowStatusSheet] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const allVibes: Array<(typeof CRAVING_VIBES)[number] | { id: 'all'; label: 'All'; emoji: '📋' }> = [
    { id: 'all', label: 'All', emoji: '📋' },
    ...CRAVING_VIBES,
  ];

  const handleEntryPress = (entry: CravingHistoryEntry) => {
    setSelectedEntry(entry);
    setShowStatusSheet(true);
  };

  const handleEntryLongPress = (entry: CravingHistoryEntry) => {
    setSelectedEntry(entry);
    setShowDeleteModal(true);
  };

  const handleStatusSelect = async (id: string, status: HistoryStatus) => {
    await updateStatus(id, status);
    setSelectedEntry(null);
  };

  const handleDeleteConfirm = async () => {
    if (selectedEntry) {
      await deleteEntry(selectedEntry.id);
      setSelectedEntry(null);
      setShowDeleteModal(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Cravings History',
          headerTitleStyle: {
            fontFamily: TYPOGRAPHY.fonts.body,
            fontSize: TYPOGRAPHY.sizes.lg,
            fontWeight: TYPOGRAPHY.weights.semibold,
          },
        }}
      />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your cravings</Text>
        <Text style={styles.headerSubtitle}>
          {history.length} {history.length === 1 ? 'entry' : 'entries'}
        </Text>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
          overScrollMode="never"
        >
          {allVibes.map((vibe) => (
            <VibeFilterChip
              key={vibe.id}
              vibe={vibe}
              isSelected={currentFilter === vibe.id}
              onPress={() => filterByVibe(vibe.id as typeof currentFilter)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.listContainer}>
        <HistoryList
          history={history.slice(0, 30)}
          isLoading={isLoading}
          onRefresh={refresh}
          onEntryPress={handleEntryPress}
          onEntryLongPress={handleEntryLongPress}
        />
      </View>

      <StatusActionSheet
        visible={showStatusSheet}
        entryId={selectedEntry?.id || ''}
        entryName={selectedEntry?.selectedDish || ''}
        onSelectStatus={handleStatusSelect}
        onDismiss={() => {
          setShowStatusSheet(false);
          setSelectedEntry(null);
        }}
      />

      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete this entry?"
        message="This craving will be removed from your history. You can't undo this action."
        confirmText="Delete"
        cancelText="Keep it"
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setShowDeleteModal(false);
          setSelectedEntry(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  headerTitle: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular,
    color: COLORS.neutrals.gray[500],
  },
  filterContainer: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.neutrals.gray[200],
    backgroundColor: COLORS.background,
  },
  filterScroll: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    gap: SPACING.xs,
  },
  chipSelected: {
    backgroundColor: COLORS.primary.darkSlate,
    borderColor: COLORS.primary.darkSlate,
  },
  chipEmoji: {
    fontSize: TYPOGRAPHY.sizes.md,
  },
  chipEmojiSelected: {},
  chipLabel: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[600],
  },
  chipLabelSelected: {
    color: COLORS.white,
  },
  listContainer: {
    flex: 1,
  },
});

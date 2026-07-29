import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Heart, X } from 'lucide-react-native';
import { storage } from '../../services/storage';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, CRAVING_VIBES } from '../../constants';
import type { LikedDish } from '../../types';

export default function LikesScreen() {
  const [likes, setLikes] = useState<LikedDish[]>([]);
  const [isClearModalVisible, setIsClearModalVisible] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadLikes = useCallback(async () => {
    setLikes(await storage.getLikes());
  }, []);

  const handlePullRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadLikes();
    setIsRefreshing(false);
  }, [loadLikes]);

  useFocusEffect(
    useCallback(() => {
      loadLikes();
    }, [loadLikes])
  );

  const handleOpen = (dish: LikedDish) => {
    const { likedAt, ...dishData } = dish;
    router.push({
      pathname: '/meal-action',
      params: { dish: JSON.stringify(dishData) },
    });
  };

  const handleRemove = async () => {
    if (!removeId) return;
    await storage.removeLike(removeId);
    setRemoveId(null);
    await loadLikes();
  };

  const handleClearAll = async () => {
    await storage.clearLikes();
    setIsClearModalVisible(false);
    await loadLikes();
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const vibeEmoji = (vibe: string) =>
    CRAVING_VIBES.find((v) => v.id === vibe)?.emoji ?? '🍽️';

  if (likes.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Heart size={48} color={COLORS.neutrals.gray[300]} />
        <Text style={styles.emptyTitle}>No likes yet</Text>
        <Text style={styles.emptyText}>
          Swipe right on dishes that sound good and they'll show up here, ready
          whenever you are.
        </Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => router.push('/(tabs)')}
        >
          <Text style={styles.emptyButtonText}>Find something tasty</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerCount}>
          {likes.length} {likes.length === 1 ? 'dish' : 'dishes'} you liked
        </Text>
        <TouchableOpacity onPress={() => setIsClearModalVisible(true)}>
          <Text style={styles.clearAll}>Start fresh</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={likes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handlePullRefresh}
            tintColor={COLORS.primary.darkSlate}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleOpen(item)}
            activeOpacity={0.8}
          >
            <View style={styles.cardEmoji}>
              <Text style={styles.cardEmojiText}>{vibeEmoji(item.vibe)}</Text>
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardDescription} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.cardMeta}>
                <Text style={styles.cardCategory}>{item.category}</Text>
                <Text style={styles.cardDate}>{formatDate(item.likedAt)}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => setRemoveId(item.id)}
              accessibilityLabel={`Remove ${item.name} from likes`}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={18} color={COLORS.neutrals.gray[400]} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <ConfirmationModal
        visible={isClearModalVisible}
        title="Start fresh?"
        message="This clears your liked dishes so you can build a new list. Cravings change - that's the whole point!"
        confirmText="Clear all"
        onConfirm={handleClearAll}
        onCancel={() => setIsClearModalVisible(false)}
      />

      <ConfirmationModal
        visible={!!removeId}
        title="Remove this dish?"
        message="It won't appear in your likes anymore. You can always swipe right on it again later."
        confirmText="Remove"
        onConfirm={handleRemove}
        onCancel={() => setRemoveId(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  emptyButton: {
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  emptyButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerCount: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
  },
  clearAll: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.burntRose,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    gap: SPACING.md,
  },
  cardEmoji: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.neutrals.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardEmojiText: {
    fontSize: 24,
  },
  cardContent: {
    flex: 1,
  },
  cardName: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs / 2,
  },
  cardDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
    marginBottom: SPACING.xs,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  cardCategory: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.darkSlate,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardDate: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[400],
  },
  removeButton: {
    padding: SPACING.xs,
  },
});

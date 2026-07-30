import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { SwipeCard } from './SwipeCard';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS } from '../constants';
import type { DishSuggestion } from '../types';

interface SuggestionListProps {
  suggestions: DishSuggestion[];
  acceptedIds: string[];
  declinedIds: string[];
  isLoading: boolean;
  onAccept: (dish: DishSuggestion) => void;
  onDecline: (dish: DishSuggestion) => void;
  onChoose: (dish: DishSuggestion) => void;
  onRefresh: () => Promise<void>;
}

export const SuggestionList: React.FC<SuggestionListProps> = ({
  suggestions,
  acceptedIds,
  declinedIds,
  isLoading,
  onAccept,
  onDecline,
  onChoose,
  onRefresh,
}) => {
  const remainingSuggestions = suggestions.filter(
    (s) => !declinedIds.includes(s.id) && !acceptedIds.includes(s.id)
  );
  const likedThisBatch = suggestions.filter((s) => acceptedIds.includes(s.id));

  // The user picked a dish from their liked batch - record it and go.
  const handleChoose = (dish: DishSuggestion) => {
    onChoose(dish);
    router.push({
      pathname: '/meal-action',
      params: { dish: JSON.stringify(dish) },
    });
  };

  // Swiped up (or tapped "I want this") on a card mid-deck. Save it like any
  // other yum, then skip the rest of the swiping and act on it right away.
  const handleChooseNow = (dish: DishSuggestion) => {
    onAccept(dish);
    handleChoose(dish);
  };

  if (isLoading && suggestions.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
        <Text style={styles.loadingText}>Finding delicious ideas...</Text>
      </View>
    );
  }

  if (suggestions.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>No suggestions found</Text>
        <Text style={styles.emptyText}>
          Try adjusting your craving or add some details
        </Text>
      </View>
    );
  }

  // Deck finished - review what they liked and pick one.
  if (remainingSuggestions.length === 0) {
    if (likedThisBatch.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyTitle}>Nothing hit the spot?</Text>
          <Text style={styles.emptyText}>
            No worries - cravings are picky. Let's try a fresh batch.
          </Text>
          <TouchableOpacity style={styles.resetButton} onPress={onRefresh}>
            <Text style={styles.resetText}>Get fresh ideas</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.reviewContainer}>
        <View style={styles.reviewHeader}>
          <Text style={styles.reviewTitle}>Your yums</Text>
          <Text style={styles.reviewSubtitle}>
            You liked {likedThisBatch.length}{' '}
            {likedThisBatch.length === 1 ? 'dish' : 'dishes'} - pick one to get
            started
          </Text>
        </View>

        <ScrollView
          style={styles.reviewList}
          contentContainerStyle={styles.reviewListContent}
        >
          {likedThisBatch.map((dish) => (
            <TouchableOpacity
              key={dish.id}
              style={styles.likedCard}
              onPress={() => handleChoose(dish)}
              activeOpacity={0.8}
            >
              <View style={styles.likedIconContainer}>
                <Heart
                  size={20}
                  color={COLORS.primary.burntRose}
                  fill={COLORS.primary.burntRose}
                />
              </View>
              <View style={styles.likedContent}>
                <Text style={styles.likedName}>{dish.name}</Text>
                <Text style={styles.likedDescription} numberOfLines={2}>
                  {dish.description}
                </Text>
              </View>
              <Text style={styles.likedChevron}>→</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.moreIdeasButton} onPress={onRefresh}>
            <Text style={styles.moreIdeasText}>Keep swiping fresh ideas</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const visibleCards = remainingSuggestions.slice(0, 3);
  const swipedCount = suggestions.length - remainingSuggestions.length;
  const progress = suggestions.length > 0 ? swipedCount / suggestions.length : 0;

  return (
    <View style={styles.container}>
      <View style={styles.progressRow}>
        <Text style={styles.remainingCount}>
          {remainingSuggestions.length}{' '}
          {remainingSuggestions.length === 1 ? 'card' : 'cards'} left
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        {likedThisBatch.length > 0 && (
          <Text style={styles.likedCount}>♥ {likedThisBatch.length}</Text>
        )}
      </View>

      <View style={styles.stackContainer}>
        {visibleCards.map((dish, index) => {
          const isTop = index === 0;

          return (
            <SwipeCard
              key={dish.id}
              dish={dish}
              onAccept={() => onAccept(dish)}
              onDecline={() => onDecline(dish)}
              onChooseNow={() => handleChooseNow(dish)}
              isTop={isTop}
              stackIndex={index}
              totalCards={visibleCards.length}
            />
          );
        })}
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionsText}>
          Swipe right on everything that sounds good - you'll pick from your
          likes at the end
        </Text>
        <Text style={styles.instructionsHint}>
          Already sold on one? Swipe up to go straight to it.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stackContainer: {
    width: '100%',
    height: 480,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  remainingCount: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.neutrals.gray[200],
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.mutedTeal,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  instructions: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  instructionsText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[400],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
  },
  instructionsHint: {
    marginTop: SPACING.xs,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.burntRose,
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
  },
  likedCount: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.burntRose,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  resetButton: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: 24,
  },
  resetText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  reviewContainer: {
    flex: 1,
  },
  reviewHeader: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    alignItems: 'center',
  },
  reviewTitle: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontFamily: TYPOGRAPHY.fonts.primary,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.xs,
    letterSpacing: -0.3,
  },
  reviewSubtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
  },
  reviewList: {
    flex: 1,
  },
  reviewListContent: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  likedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    gap: SPACING.md,
  },
  likedIconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: `${COLORS.primary.burntRose}12`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  likedContent: {
    flex: 1,
  },
  likedName: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.xs / 2,
  },
  likedDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  likedChevron: {
    fontSize: TYPOGRAPHY.sizes.lg,
    color: COLORS.neutrals.gray[400],
    fontWeight: TYPOGRAPHY.weights.semibold as any,
  },
  moreIdeasButton: {
    marginTop: SPACING.sm,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  moreIdeasText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
});

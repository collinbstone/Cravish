import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  PanGestureHandler,
  State,
  type PanGestureHandlerEventPayload,
  type HandlerStateChangeEvent,
} from 'react-native-gesture-handler';
import { ArrowUp } from 'lucide-react-native';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, CATEGORY_EMOJIS, CRAVING_VIBES } from '../constants';
import { mealdb } from '../services/mealdb';
import { useShowFoodPhotos } from '../hooks/useShowFoodPhotos';
import type { DishSuggestion } from '../types';

function dishEmoji(dish: DishSuggestion): string {
  return (
    CATEGORY_EMOJIS[dish.category] ??
    CRAVING_VIBES.find((v) => v.id === dish.vibe)?.emoji ??
    '🍽️'
  );
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const SWIPE_UP_THRESHOLD = 110;
const SWIPE_OUT_DURATION = 250;

interface SwipeCardProps {
  dish: DishSuggestion;
  onAccept: () => void;
  onDecline: () => void;
  /** Skip the rest of the deck and go straight to this dish. */
  onChooseNow?: () => void;
  isTop?: boolean;
  stackIndex?: number;
  totalCards?: number;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  dish,
  onAccept,
  onDecline,
  onChooseNow,
  isTop = false,
  stackIndex = 0,
  totalCards = 1,
}) => {
  // Calculate stack positioning (cards behind the top card)
  const offset = stackIndex;
  const scale = 1 - offset * 0.05;
  const stackTranslateY = offset * 8;
  const stackOpacity = 1 - offset * 0.15;
  const zIndex = totalCards - stackIndex;
  const translateX = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(0)).current;
  const rotate = React.useRef(new Animated.Value(0)).current;

  // Search results carry their photo; static dishes look one up lazily.
  // When the user has photos turned off (queasy mode) we skip all of it
  // and show a friendly emoji instead.
  const showPhotos = useShowFoodPhotos();
  const [imageUrl, setImageUrl] = useState<string | null>(dish.imageUrl ?? null);
  useEffect(() => {
    let cancelled = false;
    if (showPhotos === true && !dish.imageUrl) {
      mealdb.findThumbnail(dish.name).then((url) => {
        if (!cancelled && url) setImageUrl(url);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [dish.id, showPhotos]);

  const resetPosition = useCallback(() => {
    Animated.spring(translateX, {
      toValue: 0,
      friction: 5,
      useNativeDriver: true,
    }).start();
    Animated.spring(translateY, {
      toValue: 0,
      friction: 5,
      useNativeDriver: true,
    }).start();
    Animated.spring(rotate, {
      toValue: 0,
      friction: 5,
      useNativeDriver: true,
    }).start();
  }, [translateX, translateY, rotate]);

  const forceSwipe = useCallback((direction: 'left' | 'right') => {
    const x = direction === 'right' ? SCREEN_WIDTH : -SCREEN_WIDTH;
    const rotation = direction === 'right' ? 30 : -30;

    Animated.timing(translateX, {
      toValue: x,
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: true,
    }).start(() => {
      if (direction === 'right') {
        onAccept();
      } else {
        onDecline();
      }
    });

    Animated.timing(rotate, {
      toValue: rotation,
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: true,
    }).start();
  }, [translateX, rotate, onAccept, onDecline]);

  // Up means "this is the one" - the card flies off the top and we jump
  // straight to it instead of making them swipe through the rest.
  const forceSwipeUp = useCallback(() => {
    if (!onChooseNow) return;

    Animated.timing(translateY, {
      toValue: -SCREEN_HEIGHT,
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: true,
    }).start(() => {
      onChooseNow();
    });
  }, [translateY, onChooseNow]);

  const onGestureEvent = Animated.event(
    [
      {
        nativeEvent: {
          translationX: translateX,
          translationY: translateY,
        },
      },
    ],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = useCallback((event: HandlerStateChangeEvent<PanGestureHandlerEventPayload>) => {
    const { state, translationX, translationY } = event.nativeEvent;

    if (state === State.END) {
      const isUpwardSwipe =
        translationY < -SWIPE_UP_THRESHOLD && Math.abs(translationX) < SWIPE_THRESHOLD;

      if (onChooseNow && isUpwardSwipe) {
        forceSwipeUp();
      } else if (translationX > SWIPE_THRESHOLD) {
        forceSwipe('right');
      } else if (translationX < -SWIPE_THRESHOLD) {
        forceSwipe('left');
      } else {
        resetPosition();
      }
    }
  }, [forceSwipe, forceSwipeUp, resetPosition, onChooseNow]);

  const interpolateRotation = rotate.interpolate({
    inputRange: [-30, 30],
    outputRange: ['-30deg', '30deg'],
  });

  const likeOpacity = translateX.interpolate({
    inputRange: [0, SCREEN_WIDTH * 0.25],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = translateX.interpolate({
    inputRange: [-SCREEN_WIDTH * 0.25, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const chooseNowOpacity = translateY.interpolate({
    inputRange: [-SWIPE_UP_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const cardStyle = {
    transform: [
      { translateX },
      { translateY },
      { rotate: interpolateRotation },
    ],
  };

  return (
    <View style={[styles.container, { zIndex, opacity: stackOpacity, transform: [{ scale }, { translateY: stackTranslateY }] }]} pointerEvents={isTop ? 'auto' : 'none'}>
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
        enabled={isTop}
      >
        <Animated.View style={[styles.card, cardStyle]}>
          {/* Dish Photo - or a gentle emoji when photos are off / loading */}
          <View style={styles.imageContainer}>
            {showPhotos === true && imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.dishImage} resizeMode="cover" />
            ) : (
              <View style={styles.placeholderImage}>
                <Text style={styles.placeholderText}>{dishEmoji(dish)}</Text>
              </View>
            )}

            {/* Like Badge */}
            <Animated.View style={[styles.badge, styles.likeBadge, { opacity: likeOpacity }]}>
              <Text style={[styles.badgeText, { color: COLORS.success }]}>YUM!</Text>
            </Animated.View>

            {/* Nope Badge */}
            <Animated.View style={[styles.badge, styles.nopeBadge, { opacity: nopeOpacity }]}>
              <Text style={[styles.badgeText, { color: COLORS.error }]}>NOPE</Text>
            </Animated.View>

            {/* "That's the one" badge - shown while dragging the card upward */}
            {onChooseNow && (
              <Animated.View
                style={[styles.chooseNowBadgeWrap, { opacity: chooseNowOpacity }]}
                pointerEvents="none"
              >
                <View style={styles.chooseNowBadge}>
                  <Text style={[styles.badgeText, { color: COLORS.primary.burntRose }]}>
                    THIS ONE!
                  </Text>
                </View>
              </Animated.View>
            )}
          </View>

          {/* Content Area */}
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.name} numberOfLines={2}>
                {dish.name}
              </Text>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{dish.category}</Text>
              </View>
            </View>
            <Text style={styles.description} numberOfLines={3}>
              {dish.description}
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.declineButton]}
              onPress={() => forceSwipe('left')}
              disabled={!isTop}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`Pass on ${dish.name}`}
            >
              <Text style={styles.declineIcon}>✕</Text>
            </TouchableOpacity>
            {onChooseNow && (
              <TouchableOpacity
                style={styles.chooseNowButton}
                onPress={forceSwipeUp}
                disabled={!isTop}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`I want ${dish.name} - skip the rest`}
              >
                <ArrowUp size={24} color={COLORS.white} />
                <Text style={styles.chooseNowLabel}>I want this</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => forceSwipe('right')}
              disabled={!isTop}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`Accept ${dish.name}`}
            >
              <Text style={styles.acceptIcon}>♥</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: SCREEN_WIDTH - SPACING.lg * 2,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS['2xl'],
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  imageContainer: {
    height: 280,
    backgroundColor: COLORS.neutrals.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  dishImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.neutrals.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 60,
  },
  badge: {
    position: 'absolute',
    top: 24,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 4,
    transform: [{ rotate: '-15deg' }],
  },
  likeBadge: {
    left: 24,
    borderColor: COLORS.success,
  },
  nopeBadge: {
    right: 24,
    borderColor: COLORS.error,
  },
  chooseNowBadgeWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 108,
    alignItems: 'center',
  },
  chooseNowBadge: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 4,
    borderColor: COLORS.primary.burntRose,
    backgroundColor: `${COLORS.white}E6`,
  },
  badgeText: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    fontFamily: TYPOGRAPHY.fonts.body,
    letterSpacing: 2,
  },
  content: {
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  name: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginRight: SPACING.sm,
    lineHeight: 32,
  },
  categoryBadge: {
    backgroundColor: `${COLORS.primary.darkSlate}15`,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.lg,
  },
  categoryText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    lineHeight: 24,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  declineButton: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.error,
  },
  chooseNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary.burntRose,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  chooseNowLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  acceptButton: {
    backgroundColor: COLORS.success,
  },
  declineIcon: {
    fontSize: 28,
    color: COLORS.error,
    fontWeight: 'bold',
  },
  acceptIcon: {
    fontSize: 28,
    color: COLORS.white,
    fontWeight: 'bold',
  },
});

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, CATEGORY_EMOJIS } from '../constants';
import { mealdb, MealDBCategory } from '../services/mealdb';

interface CategoryPickerProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string) => void;
}

const isWeb = Platform.OS === 'web';
const SCROLL_STEP = 320;

export function CategoryPicker({
  selectedCategory,
  onSelectCategory,
}: CategoryPickerProps) {
  const [categories, setCategories] = useState<MealDBCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const [scrollX, setScrollX] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [viewWidth, setViewWidth] = useState(0);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealdb.fetchCategories();
      if (data.length === 0) {
        setError('Could not load categories');
      } else {
        setCategories(data);
      }
    } catch (err) {
      setError('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryEmoji = (categoryName: string): string => {
    return CATEGORY_EMOJIS[categoryName] || '🍽️';
  };

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      setScrollX(event.nativeEvent.contentOffset.x);
    },
    []
  );

  const scrollBy = useCallback(
    (delta: number) => {
      const maxX = Math.max(0, contentWidth - viewWidth);
      const target = Math.min(maxX, Math.max(0, scrollX + delta));
      scrollRef.current?.scrollTo({ x: target, animated: true });
    },
    [scrollX, contentWidth, viewWidth]
  );

  const canScrollLeft = scrollX > 4;
  const canScrollRight = scrollX + viewWidth < contentWidth - 4;

  if (isLoading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
        <Text style={styles.loadingText}>Loading categories...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContent}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadCategories}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What kind of meal?</Text>
      <View style={styles.scrollWrapper}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={isWeb}
          contentContainerStyle={styles.scrollContent}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onContentSizeChange={(w) => setContentWidth(w)}
          onLayout={(e) => setViewWidth(e.nativeEvent.layout.width)}
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category.strCategory;
            return (
              <TouchableOpacity
                key={category.idCategory}
                style={[
                  styles.categoryButton,
                  isSelected && styles.categoryButtonSelected,
                ]}
                onPress={() => onSelectCategory(category.strCategory)}
                activeOpacity={0.7}
              >
                <Text style={styles.categoryEmoji}>
                  {getCategoryEmoji(category.strCategory)}
                </Text>
                <Text
                  style={[
                    styles.categoryLabel,
                    isSelected && styles.categoryLabelSelected,
                  ]}
                  numberOfLines={1}
                >
                  {category.strCategory}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Mouse-friendly scroll arrows - desktop web only */}
        {isWeb && canScrollLeft && (
          <TouchableOpacity
            style={[styles.arrow, styles.arrowLeft]}
            onPress={() => scrollBy(-SCROLL_STEP)}
            accessibilityRole="button"
            accessibilityLabel="Scroll categories left"
          >
            <ChevronLeft size={22} color={COLORS.neutrals.charcoal} />
          </TouchableOpacity>
        )}
        {isWeb && canScrollRight && (
          <TouchableOpacity
            style={[styles.arrow, styles.arrowRight]}
            onPress={() => scrollBy(SCROLL_STEP)}
            accessibilityRole="button"
            accessibilityLabel="Scroll categories right"
          >
            <ChevronRight size={22} color={COLORS.neutrals.charcoal} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.neutrals.charcoal,
    marginBottom: SPACING.md,
    marginLeft: SPACING.lg,
  },
  scrollWrapper: {
    position: 'relative',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: isWeb ? SPACING.sm : 0,
  },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    shadowColor: COLORS.neutrals.charcoal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    zIndex: 10,
  },
  arrowLeft: {
    left: SPACING.xs,
  },
  arrowRight: {
    right: SPACING.xs,
  },
  categoryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    minWidth: 90,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: COLORS.neutrals.charcoal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryButtonSelected: {
    borderColor: COLORS.primary.darkSlate,
    backgroundColor: `${COLORS.primary.darkSlate}10`,
  },
  categoryEmoji: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  categoryLabel: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.neutrals.gray[600],
    textAlign: 'center',
  },
  categoryLabelSelected: {
    color: COLORS.primary.darkSlate,
    fontWeight: TYPOGRAPHY.weights.semibold,
  },
  centerContent: {
    paddingVertical: SPACING['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.neutrals.gray[500],
    marginTop: SPACING.md,
  },
  errorText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.error,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    backgroundColor: COLORS.primary.darkSlate,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
  },
  retryButtonText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.white,
  },
});

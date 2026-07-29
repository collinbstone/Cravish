import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { COLORS, SPACING, TYPOGRAPHY, RADIUS, CATEGORY_EMOJIS } from '../constants';
import type { DishSuggestion } from '../types';
import { mealdb, type MealDBRecipe } from '../services/mealdb';
import { openDeliverySearch, GROCERY_PROVIDER } from '../services/delivery';
import { useShowFoodPhotos } from '../hooks/useShowFoodPhotos';

interface RecipeViewProps {
  dish: DishSuggestion;
  onBack: () => void;
}

export const RecipeView: React.FC<RecipeViewProps> = ({ dish, onBack }) => {
  const insets = useSafeAreaInsets();
  const showPhotos = useShowFoodPhotos();
  const [recipes, setRecipes] = useState<MealDBRecipe[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [activeTab, setActiveTab] = useState<'ingredients' | 'instructions'>('ingredients');

  const loadRecipes = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const results = await mealdb.searchRecipes(dish.name);
      setRecipes(results);
      setSelectedIndex(0);
    } catch (error) {
      console.error('Error loading recipes:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecipes();
  }, [dish.name]);

  const recipe = recipes[selectedIndex] ?? null;

  const handleShopIngredients = () => {
    openDeliverySearch('instacart', recipe ? recipe.name : dish.name);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Finding Recipes...' }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
          <Text style={styles.loadingText}>Finding a recipe...</Text>
          <Text style={styles.loadingSubtext}>Searching for {dish.name}</Text>
        </View>
      </View>
    );
  }

  if (hasError || !recipe) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Recipe' }} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🍳</Text>
          <Text style={styles.errorTitle}>
            {hasError ? "Couldn't load recipes" : 'No recipe found'}
          </Text>
          <Text style={styles.errorText}>
            {hasError
              ? 'Something went wrong while fetching recipes. Check your connection and try again.'
              : `We couldn't find a recipe for ${dish.name}, but you can still grab ingredients and improvise!`}
          </Text>
          {hasError && (
            <TouchableOpacity style={styles.retryButton} onPress={loadRecipes}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.instacartButton} onPress={handleShopIngredients}>
            <Text style={styles.instacartButtonText}>
              {GROCERY_PROVIDER.emoji} Shop ingredients on {GROCERY_PROVIDER.label}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backLink} onPress={onBack}>
            <Text style={styles.backLinkText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Recipe',
          headerLeft: () => (
            <TouchableOpacity onPress={onBack} style={styles.navButton}>
              <Text style={styles.navButtonText}>← Back</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(SPACING.xl, insets.bottom) },
        ]}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Recipe Image - hidden in queasy (emoji) mode */}
        {showPhotos === true && recipe.thumbnail ? (
          <Image source={{ uri: recipe.thumbnail }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.emojiBanner}>
            <Text style={styles.emojiBannerText}>
              {CATEGORY_EMOJIS[recipe.category] ?? '🍽️'}
            </Text>
          </View>
        )}

        {/* Recipe Header */}
        <View style={styles.header}>
          <Text style={styles.dishName}>{recipe.name}</Text>
          <View style={styles.metaContainer}>
            {recipe.category ? (
              <View style={styles.metaItem}>
                <Text style={styles.metaIcon}>🍽️</Text>
                <Text style={styles.metaLabel}>Type</Text>
                <Text style={styles.metaValue}>{recipe.category}</Text>
              </View>
            ) : null}
            {recipe.area ? (
              <>
                <View style={styles.metaDivider} />
                <View style={styles.metaItem}>
                  <Text style={styles.metaIcon}>🌍</Text>
                  <Text style={styles.metaLabel}>Cuisine</Text>
                  <Text style={styles.metaValue}>{recipe.area}</Text>
                </View>
              </>
            ) : null}
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>🧺</Text>
              <Text style={styles.metaLabel}>Items</Text>
              <Text style={styles.metaValue}>{recipe.ingredients.length}</Text>
            </View>
          </View>
        </View>

        {/* More versions picker */}
        {recipes.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.versionsRow}
          >
            {recipes.map((r, index) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.versionChip, index === selectedIndex && styles.versionChipActive]}
                onPress={() => setSelectedIndex(index)}
              >
                <Text
                  style={[
                    styles.versionChipText,
                    index === selectedIndex && styles.versionChipTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {r.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'ingredients' && styles.tabActive]}
            onPress={() => setActiveTab('ingredients')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'ingredients' && styles.tabTextActive,
              ]}
            >
              Ingredients
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'instructions' && styles.tabActive]}
            onPress={() => setActiveTab('instructions')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'instructions' && styles.tabTextActive,
              ]}
            >
              Instructions
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'ingredients' ? (
            <View style={styles.section}>
              {recipe.ingredients.map((ingredient, index) => (
                <View key={index} style={styles.ingredientItem}>
                  <View style={styles.bullet} />
                  <Text style={styles.ingredientText}>
                    {ingredient.measure ? `${ingredient.measure} ` : ''}
                    {ingredient.name}
                  </Text>
                </View>
              ))}

              <TouchableOpacity style={styles.instacartButton} onPress={handleShopIngredients}>
                <Text style={styles.instacartButtonText}>
                  {GROCERY_PROVIDER.emoji} Get ingredients delivered
                </Text>
                <Text style={styles.instacartButtonSubtext}>
                  Opens {GROCERY_PROVIDER.label} — you'll shop and check out there
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.section}>
              {recipe.instructions.map((step, index) => (
                <View key={index} style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            Remember to follow safe food handling practices during pregnancy. When in doubt, consult your healthcare provider.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  navButton: {
    paddingHorizontal: SPACING.md,
  },
  navButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.primary.darkSlate,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    marginTop: SPACING.lg,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  loadingSubtext: {
    marginTop: SPACING.xs,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  errorTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    marginBottom: SPACING.sm,
  },
  errorText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    lineHeight: 24,
  },
  retryButton: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
  },
  retryButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  backLink: {
    marginTop: SPACING.md,
    padding: SPACING.sm,
  },
  backLinkText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: COLORS.neutrals.gray[100],
  },
  emojiBanner: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.neutrals.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiBannerText: {
    fontSize: 56,
  },
  header: {
    padding: SPACING.lg,
    paddingTop: SPACING.lg,
    alignItems: 'center',
  },
  dishName: {
    fontSize: TYPOGRAPHY.sizes['2xl'],
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    letterSpacing: -0.3,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  metaItem: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  metaIcon: {
    fontSize: 24,
  },
  metaLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  metaDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.neutrals.gray[200],
  },
  versionsRow: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  versionChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    maxWidth: 200,
  },
  versionChipActive: {
    backgroundColor: COLORS.primary.darkSlate,
    borderColor: COLORS.primary.darkSlate,
  },
  versionChipText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.medium as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  versionChipTextActive: {
    color: COLORS.white,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.neutrals.gray[100],
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary.darkSlate,
  },
  tabText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.neutrals.gray[600],
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  content: {
    paddingHorizontal: SPACING.lg,
  },
  section: {
    gap: SPACING.md,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.neutrals.gray[100],
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary.darkSlate,
  },
  ingredientText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  instacartButton: {
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.primary.darkSlate,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  instacartButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.semibold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  instacartButtonSubtext: {
    marginTop: SPACING.xs,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: `${COLORS.white}CC`,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  stepItem: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary.darkSlate,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold as any,
    color: COLORS.white,
    fontFamily: TYPOGRAPHY.fonts.body,
  },
  stepText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.charcoal,
    fontFamily: TYPOGRAPHY.fonts.body,
    lineHeight: 24,
    paddingTop: 2,
  },
  disclaimer: {
    marginTop: SPACING.xl,
    marginHorizontal: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.neutrals.gray[100],
    borderRadius: RADIUS.md,
  },
  disclaimerText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.regular as any,
    color: COLORS.neutrals.gray[500],
    fontFamily: TYPOGRAPHY.fonts.body,
    textAlign: 'center',
    lineHeight: 20,
  },
});

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SectionList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../constants';
import { mealdb, MealDBIngredient } from '../services/mealdb';
import { AversionToggle } from './AversionToggle';

interface Section {
  title: string;
  data: MealDBIngredient[];
}

interface IngredientPickerProps {
  selectedIds: Set<string>;
  onToggle: (ingredient: MealDBIngredient) => void;
  emptyText?: string;
}

export function IngredientPicker({
  selectedIds,
  onToggle,
  emptyText = 'No ingredients found',
}: IngredientPickerProps) {
  const [ingredients, setIngredients] = useState<MealDBIngredient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadIngredients();
  }, []);

  const loadIngredients = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealdb.fetchIngredients();
      if (data.length === 0) {
        setError('Could not load ingredients. Please try again.');
      } else {
        setIngredients(data);
      }
    } catch (err) {
      setError('Failed to load ingredients. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter ingredients based on search query
  const filteredIngredients = useMemo(() => {
    if (!searchQuery.trim()) return ingredients;
    const lowerQuery = searchQuery.toLowerCase().trim();
    return ingredients.filter((ing) =>
      ing.strIngredient.toLowerCase().includes(lowerQuery)
    );
  }, [ingredients, searchQuery]);

  // Group ingredients by first letter for section list
  const sections = useMemo<Section[]>(() => {
    const grouped = mealdb.groupIngredientsByLetter(filteredIngredients);
    return Object.keys(grouped)
      .sort()
      .map((letter) => ({
        title: letter,
        data: grouped[letter],
      }));
  }, [filteredIngredients]);

  const renderSectionHeader = useCallback(
    ({ section }: { section: Section }) => (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeaderText}>{section.title}</Text>
      </View>
    ),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: MealDBIngredient }) => (
      <View style={styles.itemContainer}>
        <AversionToggle
          label={item.strIngredient}
          selected={selectedIds.has(item.strIngredient)}
          onPress={() => onToggle(item)}
        />
      </View>
    ),
    [selectedIds, onToggle]
  );

  const renderEmptyComponent = () => {
    if (isLoading) {
      return (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary.darkSlate} />
          <Text style={styles.loadingText}>Loading ingredients...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadIngredients}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (searchQuery.trim() && filteredIngredients.length === 0) {
      return (
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>No ingredients match "{searchQuery}"</Text>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search ingredients..."
          placeholderTextColor={COLORS.neutrals.gray[400]}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchQuery('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {filteredIngredients.length > 0 && (
        <Text style={styles.resultsText}>
          {filteredIngredients.length} ingredient
          {filteredIngredients.length !== 1 ? 's' : ''}
        </Text>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.idIngredient}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListEmptyComponent={renderEmptyComponent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          sections.length === 0 && styles.emptyListContent
        }
        stickySectionHeadersEnabled={true}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.neutrals.gray[200],
    ...Platform.select({
      ios: {
        shadowColor: COLORS.neutrals.charcoal,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.neutrals.charcoal,
  },
  clearButton: {
    padding: SPACING.xs,
  },
  clearButtonText: {
    fontSize: 14,
    color: COLORS.neutrals.gray[400],
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  resultsText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.neutrals.gray[500],
    marginBottom: SPACING.md,
    marginLeft: SPACING.xs,
  },
  sectionHeader: {
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.neutrals.gray[200],
  },
  sectionHeaderText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.primary.darkSlate,
  },
  itemContainer: {
    marginBottom: SPACING.xs,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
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
  emptyText: {
    fontFamily: TYPOGRAPHY.fonts.body,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.neutrals.gray[500],
    textAlign: 'center',
  },
  emptyListContent: {
    flexGrow: 1,
  },
});

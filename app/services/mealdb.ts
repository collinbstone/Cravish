import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';

const MEALDB_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Descriptor words that rarely match MealDB recipe names on their own
const STOP_WORDS = new Set([
  'with', 'and', 'the', 'style', 'fresh', 'creamy', 'crispy', 'homemade',
  'classic', 'warm', 'cold', 'spicy', 'sweet', 'savory', 'bowl', 'plate',
]);

export interface MealDBIngredient {
  idIngredient: string;
  strIngredient: string;
  strDescription: string | null;
  strType: string | null;
}

export interface MealDBCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface RecipeIngredient {
  name: string;
  measure: string;
}

export interface MealDBRecipe {
  id: string;
  name: string;
  category: string;
  area: string;
  thumbnail: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  sourceUrl?: string;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class MealDBService {
  private async getCachedData<T>(key: string): Promise<T | null> {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const entry: CacheEntry<T> = JSON.parse(cached);
      const isExpired = Date.now() - entry.timestamp > CACHE_TTL_MS;

      if (isExpired) {
        await AsyncStorage.removeItem(key);
        return null;
      }

      return entry.data;
    } catch (error) {
      console.error('Error reading cache:', error);
      return null;
    }
  }

  private async setCachedData<T>(key: string, data: T): Promise<void> {
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(key, JSON.stringify(entry));
    } catch (error) {
      console.error('Error writing cache:', error);
    }
  }

  async fetchIngredients(): Promise<MealDBIngredient[]> {
    // Try cache first
    const cached = await this.getCachedData<MealDBIngredient[]>(
      STORAGE_KEYS.mealdbIngredientsCache
    );
    if (cached) {
      console.log('Using cached ingredients');
      return cached;
    }

    // Fetch from API
    try {
      console.log('Fetching ingredients from MealDB API...');
      const response = await fetch(`${MEALDB_BASE_URL}/list.php?i=list`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const ingredients: MealDBIngredient[] = data.meals || [];

      // Sort alphabetically by ingredient name
      const sortedIngredients = ingredients.sort((a, b) =>
        a.strIngredient.localeCompare(b.strIngredient)
      );

      // Cache the results
      await this.setCachedData(STORAGE_KEYS.mealdbIngredientsCache, sortedIngredients);

      return sortedIngredients;
    } catch (error) {
      console.error('Error fetching ingredients:', error);
      // Return empty array on error - UI should handle gracefully
      return [];
    }
  }

  async fetchCategories(): Promise<MealDBCategory[]> {
    // Try cache first
    const cached = await this.getCachedData<MealDBCategory[]>(
      STORAGE_KEYS.mealdbCategoriesCache
    );
    if (cached) {
      console.log('Using cached categories');
      return cached;
    }

    // Fetch from API
    try {
      console.log('Fetching categories from MealDB API...');
      const response = await fetch(`${MEALDB_BASE_URL}/categories.php`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const categories: MealDBCategory[] = data.categories || [];

      // Cache the results
      await this.setCachedData(STORAGE_KEYS.mealdbCategoriesCache, categories);

      return categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  async searchIngredients(query: string): Promise<MealDBIngredient[]> {
    const allIngredients = await this.fetchIngredients();
    const lowerQuery = query.toLowerCase().trim();
    
    if (!lowerQuery) return allIngredients;

    return allIngredients.filter((ingredient) =>
      ingredient.strIngredient.toLowerCase().includes(lowerQuery)
    );
  }

  private parseInstructions(text: string): string[] {
    if (!text) return [];

    let steps = text
      .split(/\r?\n+/)
      .map((line) => line.replace(/^\s*(STEP\s*\d+|\d+[.)])\s*/i, '').trim())
      .filter((line) => line.length > 2);

    // Some recipes come back as one big paragraph - split into sentences
    if (steps.length <= 1) {
      steps = text
        .replace(/\r?\n/g, ' ')
        .split(/(?<=[.!?])\s+(?=[A-Z])/)
        .map((s) => s.trim())
        .filter((s) => s.length > 2);
    }

    return steps;
  }

  private parseMeal(meal: Record<string, string | null>): MealDBRecipe {
    const ingredients: RecipeIngredient[] = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`]?.trim();
      if (!name) continue;
      ingredients.push({
        name,
        measure: meal[`strMeasure${i}`]?.trim() || '',
      });
    }

    return {
      id: meal.idMeal || '',
      name: meal.strMeal || '',
      category: meal.strCategory || '',
      area: meal.strArea || '',
      thumbnail: meal.strMealThumb || '',
      ingredients,
      instructions: this.parseInstructions(meal.strInstructions || ''),
      sourceUrl: meal.strSource || undefined,
    };
  }

  private async searchByName(query: string): Promise<MealDBRecipe[]> {
    const response = await fetch(
      `${MEALDB_BASE_URL}/search.php?s=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const meals: Record<string, string | null>[] = data.meals || [];
    return meals.map((meal) => this.parseMeal(meal));
  }

  private hashString(text: string): number {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash * 31 + text.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
  }

  // Search recipes for a dish name, relaxing the query word-by-word
  // ("Creamy Chicken Noodle Soup" -> "chicken", "noodle", ...) until something hits.
  // Results are ranked by similarity to the full dish name, with ties ordered
  // per-dish, so similar dishes (Chicken Soup vs Chicken Pot Pie) don't all
  // land on an identical recipe list.
  async searchRecipes(dishName: string, limit = 5): Promise<MealDBRecipe[]> {
    const cleaned = dishName.trim();
    if (!cleaned) return [];

    const words = cleaned
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
      .sort((a, b) => b.length - a.length);

    const attempts = [cleaned, ...words.filter((w) => w !== cleaned.toLowerCase())];

    for (const attempt of attempts) {
      try {
        const results = await this.searchByName(attempt);
        if (results.length > 0) {
          return this.rankBySimilarity(results, cleaned).slice(0, limit);
        }
      } catch (error) {
        console.error(`Error searching recipes for "${attempt}":`, error);
      }
    }

    return [];
  }

  private rankBySimilarity(results: MealDBRecipe[], dishName: string): MealDBRecipe[] {
    const dishWords = dishName
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    const dishHash = this.hashString(dishName.toLowerCase());

    return results
      .map((recipe) => {
        const name = recipe.name.toLowerCase();
        const score = dishWords.filter((w) => name.includes(w)).length;
        // Per-dish tiebreaker: same score group orders differently per dish
        const tiebreak = this.hashString(recipe.name) ^ dishHash;
        return { recipe, score, tiebreak };
      })
      .sort((a, b) => b.score - a.score || a.tiebreak - b.tiebreak)
      .map((entry) => entry.recipe);
  }

  // Small in-memory cache so swipe cards don't re-query per render.
  private thumbnailCache = new Map<string, string | null>();

  async findThumbnail(dishName: string): Promise<string | null> {
    const key = dishName.toLowerCase().trim();
    if (this.thumbnailCache.has(key)) {
      return this.thumbnailCache.get(key) ?? null;
    }

    try {
      const recipes = await this.searchRecipes(dishName, 1);
      const thumbnail = recipes[0]?.thumbnail || null;
      this.thumbnailCache.set(key, thumbnail);
      return thumbnail;
    } catch {
      this.thumbnailCache.set(key, null);
      return null;
    }
  }

  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.mealdbIngredientsCache,
        STORAGE_KEYS.mealdbCategoriesCache,
      ]);
      console.log('MealDB cache cleared');
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  // Group ingredients by first letter for sectioned list
  groupIngredientsByLetter(
    ingredients: MealDBIngredient[]
  ): Record<string, MealDBIngredient[]> {
    return ingredients.reduce((acc, ingredient) => {
      const firstLetter = ingredient.strIngredient.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = [];
      }
      acc[firstLetter].push(ingredient);
      return acc;
    }, {} as Record<string, MealDBIngredient[]>);
  }
}

export const mealdb = new MealDBService();

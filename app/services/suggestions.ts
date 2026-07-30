import { LIMITS } from '../constants';
import { mealdb, type MealDBRecipe } from './mealdb';
import type {
  CravingVibe,
  Aversion,
  Craving,
  DishSuggestion,
  SuggestionRequest,
  SuggestionResponse
} from '../types';

// Dishes keyed by craving keywords - when a saved craving matches, these
// jump into the deck alongside the vibe-based ideas.
const CRAVING_DISH_IDEAS: Record<string, Array<{name: string, description: string, category: string}>> = {
  pickle: [
    { name: 'Fried Pickles', description: 'Crispy battered dill pickle chips with ranch', category: 'Snack' },
    { name: 'Pickle & Cheese Board', description: 'Sharp cheddar, crackers, and plenty of pickles', category: 'Snack' },
  ],
  'peanut butter': [
    { name: 'PB Banana Toast', description: 'Peanut butter and banana on warm toast with honey', category: 'Snack' },
    { name: 'Peanut Noodles', description: 'Noodles tossed in a creamy peanut sauce', category: 'Asian' },
  ],
  chocolate: [
    { name: 'Chocolate Lava Cake', description: 'Warm cake with a molten chocolate center', category: 'Dessert' },
    { name: 'Chocolate Covered Strawberries', description: 'Fresh berries dipped in dark chocolate', category: 'Dessert' },
  ],
  'ice cream': [
    { name: 'Sundae Bar Bowl', description: 'Vanilla ice cream with all the toppings', category: 'Dessert' },
    { name: 'Affogato', description: 'Ice cream drowned in decaf espresso', category: 'Dessert' },
  ],
  pizza: [
    { name: 'Margherita Pizza', description: 'Fresh mozzarella, basil, and tomato', category: 'Italian' },
    { name: 'French Bread Pizza', description: 'Crusty bread loaded with cheese and toppings', category: 'American' },
  ],
  taco: [
    { name: 'Street Tacos', description: 'Soft corn tortillas with your favorite filling', category: 'Mexican' },
    { name: 'Taco Salad Bowl', description: 'All the taco goodness over crisp lettuce', category: 'Mexican' },
  ],
  ramen: [
    { name: 'Miso Ramen', description: 'Rich miso broth with noodles and soft egg', category: 'Japanese' },
  ],
  sushi: [
    { name: 'Veggie Sushi Rolls', description: 'Avocado and cucumber rolls (pregnancy-friendly picks)', category: 'Japanese' },
  ],
  cheese: [
    { name: 'Baked Brie', description: 'Melty brie with honey and toasted bread', category: 'Snack' },
    { name: 'Quesadilla', description: 'Crispy tortilla packed with melted cheese', category: 'Mexican' },
  ],
  mango: [
    { name: 'Mango Sticky Rice', description: 'Sweet coconut rice with fresh mango', category: 'Thai' },
    { name: 'Mango Smoothie', description: 'Frozen mango blended with yogurt', category: 'Drink' },
  ],
  watermelon: [
    { name: 'Watermelon Feta Salad', description: 'Juicy watermelon with feta and mint', category: 'Salad' },
  ],
  pancake: [
    { name: 'Fluffy Buttermilk Pancakes', description: 'A tall stack with maple syrup', category: 'Breakfast' },
  ],
  burger: [
    { name: 'Smash Burger', description: 'Crispy-edged patty with melty cheese', category: 'American' },
  ],
  'mac & cheese': [
    { name: 'Baked Mac & Cheese', description: 'Three-cheese sauce with a crispy top', category: 'Comfort' },
  ],
  citrus: [
    { name: 'Citrus Salad', description: 'Oranges and grapefruit with a honey drizzle', category: 'Fruit' },
  ],
  strawberr: [
    { name: 'Strawberry Shortcake', description: 'Fresh berries and cream on sweet biscuits', category: 'Dessert' },
  ],
};

const FALLBACK_SUGGESTIONS: Record<CravingVibe, Array<{name: string, description: string, category: string}>> = {
  sweet: [
    { name: 'Berry Smoothie Bowl', description: 'Fresh mixed berries with granola and honey', category: 'Breakfast' },
    { name: 'Dark Chocolate Trail Mix', description: 'Almonds, dried cranberries, and dark chocolate chunks', category: 'Snack' },
    { name: 'Cinnamon Apple Slices', description: 'Crisp apples with cinnamon and a touch of caramel', category: 'Snack' },
    { name: 'Greek Yogurt Parfait', description: 'Layered yogurt, granola, and fresh fruit', category: 'Breakfast' },
    { name: 'Banana Oat Cookies', description: 'Soft-baked cookies with ripe banana and oats', category: 'Dessert' },
  ],
  savory: [
    { name: 'Mushroom Risotto', description: 'Creamy arborio rice with sautéed mushrooms', category: 'Italian' },
    { name: 'Chicken Noodle Soup', description: 'Warm broth with tender chicken and vegetables', category: 'Soup' },
    { name: 'Spinach and Feta Quiche', description: 'Flaky crust with savory egg filling', category: 'Breakfast' },
    { name: 'Tomato Basil Soup', description: 'Rich tomato soup with fresh basil', category: 'Soup' },
    { name: 'Loaded Baked Potato', description: 'Fluffy potato with cheese, chives, and sour cream', category: 'Comfort' },
  ],
  salty: [
    { name: 'Sea Salt Edamame', description: 'Steamed soybeans with flaky sea salt', category: 'Snack' },
    { name: 'Cheese and Crackers', description: 'Assorted cheeses with whole grain crackers', category: 'Snack' },
    { name: 'Olives and Hummus', description: 'Mediterranean olives with creamy hummus', category: 'Snack' },
    { name: 'Salted Roasted Nuts', description: 'Mixed nuts lightly seasoned and roasted', category: 'Snack' },
    { name: 'Pickle Spears', description: 'Crisp dill pickles for that salty tang', category: 'Snack' },
  ],
  spicy: [
    { name: 'Mild Chicken Tikka', description: 'Tender chicken in aromatic, gently spiced sauce', category: 'Indian' },
    { name: 'Salsa and Chips', description: 'Fresh tomato salsa with crispy tortilla chips', category: 'Mexican' },
    { name: 'Kimchi Fried Rice', description: 'Fried rice with fermented vegetables (mild heat)', category: 'Korean' },
    { name: 'Spicy Tuna Roll', description: 'Sushi roll with a kick of sriracha', category: 'Japanese' },
    { name: 'Thai Basil Chicken', description: 'Stir-fried chicken with Thai basil (adjustable heat)', category: 'Thai' },
  ],
  cold: [
    { name: 'Fresh Watermelon', description: 'Chilled, juicy watermelon slices', category: 'Fruit' },
    { name: 'Iced Cucumber Soup', description: 'Refreshing chilled soup with dill', category: 'Soup' },
    { name: 'Cold Soba Noodles', description: 'Japanese buckwheat noodles with dipping sauce', category: 'Japanese' },
    { name: 'Gazpacho', description: 'Chilled Spanish tomato soup', category: 'Soup' },
    { name: 'Frozen Grapes', description: 'Sweet grapes frozen for a refreshing treat', category: 'Snack' },
  ],
  comfort: [
    { name: 'Mac and Cheese', description: 'Creamy cheese sauce over elbow pasta', category: 'American' },
    { name: 'Grilled Cheese Sandwich', description: 'Golden crispy bread with melted cheese', category: 'American' },
    { name: 'Chicken Pot Pie', description: 'Flaky crust with creamy chicken filling', category: 'Comfort' },
    { name: 'Mashed Potatoes', description: 'Buttery smooth potatoes with gravy', category: 'Side' },
    { name: 'Chicken Soup', description: 'Classic comfort in a warm bowl', category: 'Soup' },
  ],
  light: [
    { name: 'Mixed Green Salad', description: 'Fresh greens with light vinaigrette', category: 'Salad' },
    { name: 'Veggie Spring Rolls', description: 'Rice paper rolls with fresh vegetables', category: 'Vietnamese' },
    { name: 'Cucumber Sandwiches', description: 'Tea sandwiches with cream cheese and cucumber', category: 'Light' },
    { name: 'Fruit Salad', description: 'Seasonal fresh fruits mixed together', category: 'Fruit' },
    { name: 'Clear Broth Soup', description: 'Light vegetable broth with greens', category: 'Soup' },
  ],
  carby: [
    { name: 'Garlic Bread', description: 'Toasty bread with garlic butter and herbs', category: 'Italian' },
    { name: 'Plain Bagel', description: 'Fresh bagel with cream cheese spread', category: 'Breakfast' },
    { name: 'Rice Porridge', description: 'Warm congee with simple toppings', category: 'Asian' },
    { name: 'Pasta Aglio e Olio', description: 'Spaghetti with garlic and olive oil', category: 'Italian' },
    { name: 'Steamed Buns', description: 'Soft, fluffy bao buns', category: 'Chinese' },
  ],
};

class SuggestionService {
  private filterByAversions(
    suggestions: Array<{name: string, description: string, category: string}>,
    aversions: Aversion[]
  ): Array<{name: string, description: string, category: string}> {
    const strictAversions = aversions
      .filter(a => a.intensity === 3)
      .map(a => a.label.toLowerCase());
    
    if (strictAversions.length === 0) {
      return suggestions;
    }

    return suggestions.filter(suggestion => {
      const text = (suggestion.name + ' ' + suggestion.description).toLowerCase();
      return !strictAversions.some(aversion => text.includes(aversion));
    });
  }

  // Turn the user's saved cravings into concrete dishes for the deck.
  private dishesFromCravings(
    cravings: Craving[]
  ): Array<{name: string, description: string, category: string}> {
    const dishes: Array<{name: string, description: string, category: string}> = [];

    for (const craving of cravings) {
      const label = craving.label.toLowerCase();
      const match = Object.keys(CRAVING_DISH_IDEAS).find((keyword) =>
        label.includes(keyword)
      );
      if (match) {
        dishes.push(...CRAVING_DISH_IDEAS[match]);
      } else {
        dishes.push({
          name: craving.label,
          description: `Straight-up ${craving.label.toLowerCase()} - sometimes the craving knows best`,
          category: 'Your craving',
        });
      }
    }

    return dishes;
  }

  private describeRecipe(recipe: MealDBRecipe): string {
    const ingredients = recipe.ingredients
      .slice(0, 3)
      .map((i) => i.name.toLowerCase());
    if (ingredients.length > 0) {
      return `Made with ${ingredients.join(', ')}`;
    }
    return [recipe.area, recipe.category].filter(Boolean).join(' · ') || 'A tasty idea';
  }

  // Real dish search against TheMealDB for the free-text box
  // (e.g. "chicken" -> actual chicken dishes as swipe cards).
  private async dishesFromSearch(
    query: string
  ): Promise<Array<{name: string, description: string, category: string, imageUrl?: string}>> {
    try {
      const recipes = await mealdb.searchRecipes(query, 8);
      return recipes.map((recipe) => ({
        name: recipe.name,
        description: this.describeRecipe(recipe),
        category: recipe.area || recipe.category || 'Search result',
        imageUrl: recipe.thumbnail || undefined,
      }));
    } catch (error) {
      console.error('Error searching dishes:', error);
      return [];
    }
  }

  // Meal options are applied where the current data can actually support
  // them: vegan/vegetarian match on category text. "High protein" can't be
  // verified from TheMealDB (no nutrition data) so it's a no-op until the
  // curated dish dataset lands.
  private filterByMealOptions(
    suggestions: Array<{name: string, description: string, category: string}>,
    mealOptions: string[]
  ): Array<{name: string, description: string, category: string}> {
    const dietary = mealOptions.filter((o) => o === 'vegan' || o === 'vegetarian');
    if (dietary.length === 0) return suggestions;

    const filtered = suggestions.filter((s) => {
      const text = `${s.name} ${s.description} ${s.category}`.toLowerCase();
      return dietary.some((option) => text.includes(option));
    });

    // Never hand back an empty deck just because a filter was too strict.
    return filtered.length >= LIMITS.minSuggestions ? filtered : suggestions;
  }

  async generateSuggestions(
    request: SuggestionRequest
  ): Promise<SuggestionResponse> {
    const { vibes, freeText, aversions, cravings, mealOptions, excludeNames } = request;
    const activeVibes = vibes.length > 0 ? vibes : (['comfort'] as CravingVibe[]);

    // A typed search leads the deck with real MealDB dishes. When the
    // search hits, saved-craving dishes step aside - the user has told us
    // exactly what they want right now. Each source is shuffled on its own
    // so the deck feels fresh every visit without search results losing
    // their place at the front.
    const searchDishes = freeText?.trim()
      ? this.shuffleArray(await this.dishesFromSearch(freeText.trim()))
      : [];

    const cravingDishes =
      searchDishes.length >= 3 || !cravings?.length
        ? []
        : this.shuffleArray(this.dishesFromCravings(cravings));

    // Interleave across vibes so a 3-vibe pick doesn't show all of vibe #1
    // before any of vibe #2.
    const vibeDishes: Array<{name: string, description: string, category: string}> = [];
    const perVibe = activeVibes.map((v) => this.shuffleArray(FALLBACK_SUGGESTIONS[v]));
    const longest = Math.max(0, ...perVibe.map((list) => list.length));
    for (let i = 0; i < longest; i++) {
      for (const list of perVibe) {
        if (list[i]) vibeDishes.push(list[i]);
      }
    }

    let suggestions = [...searchDishes, ...cravingDishes, ...vibeDishes];

    // De-dupe by name in case a craving dish overlaps a vibe dish.
    const seen = new Set<string>();
    suggestions = suggestions.filter((s) => {
      const key = s.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    suggestions = this.filterByAversions(suggestions, aversions);

    if (mealOptions?.length) {
      suggestions = this.filterByMealOptions(suggestions, mealOptions);
    }

    if (freeText && freeText.trim()) {
      const keywords = freeText.toLowerCase().split(/\s+/);
      suggestions = suggestions.filter(s => {
        const text = (s.name + ' ' + s.description).toLowerCase();
        const hasNegation = keywords.some(k => 
          k.startsWith('no ') || k.startsWith('not ') || k.startsWith('without ')
        );
        if (!hasNegation) return true;
        
        const negatedTerms = keywords
          .filter(k => k.startsWith('no ') || k.startsWith('not ') || k.startsWith('without '))
          .map(k => k.replace(/^(no |not |without )/, ''));
        
        return !negatedTerms.some(term => text.includes(term));
      });
    }
    
    // Dishes the user already swiped through this session go to the back of
    // the pile, so "shuffle for more" actually brings up new ideas. They're
    // kept rather than dropped - a short deck of repeats beats an empty one.
    if (excludeNames?.length) {
      const alreadySeen = new Set(excludeNames.map((name) => name.toLowerCase()));
      const fresh = suggestions.filter((s) => !alreadySeen.has(s.name.toLowerCase()));
      const repeats = suggestions.filter((s) => alreadySeen.has(s.name.toLowerCase()));
      suggestions = [...fresh, ...repeats];
    }

    if (suggestions.length < LIMITS.minSuggestions) {
      const generic = [
        { name: 'Fresh Fruit Plate', description: 'Seasonal fruits arranged beautifully', category: 'Healthy' },
        { name: 'Simple Green Salad', description: 'Mixed greens with light dressing', category: 'Salad' },
        { name: 'Yogurt with Honey', description: 'Creamy yogurt drizzled with honey', category: 'Snack' },
      ];
      suggestions = [...suggestions, ...generic].slice(0, LIMITS.maxSuggestions);
    }
    
    const primaryVibe = activeVibes[0];
    const dishes: DishSuggestion[] = suggestions.slice(0, LIMITS.maxSuggestions).map((s, i) => ({
      id: `${primaryVibe}-${Date.now()}-${i}`,
      name: s.name,
      description: s.description,
      category: s.category,
      vibe: primaryVibe,
      imageUrl: (s as { imageUrl?: string }).imageUrl,
    }));
    
    return {
      dishes,
      source: 'fallback',
    };
  }

  private shuffleArray<T>(array: readonly T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  shuffleSuggestions(dishes: DishSuggestion[]): DishSuggestion[] {
    return this.shuffleArray(dishes);
  }
}

export const suggestionService = new SuggestionService();

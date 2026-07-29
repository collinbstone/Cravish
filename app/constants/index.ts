export const BRAND = {
  name: 'Crāvish',
  tagline: "Helping your cravings make up their mind.",
} as const;

export const COLORS = {
  primary: {
    darkSlate: '#35524A',
    mutedTeal: '#9DBF9E',
    burntRose: '#904E55',
    softBlush: '#FAE3E3',
  },
  secondary: {
    beige: '#D0D6B6',
    terracotta: '#B2675E',
    desertSand: '#F7D4BC',
    // Accent aliases used by intensity indicators
    green: '#9DBF9E',
    pink: '#B2675E',
  },
  neutrals: {
    charcoal: '#2D3436',
    gray: {
      100: '#F5F5F5',
      200: '#E0E0E0',
      300: '#BDBDBD',
      400: '#9E9E9E',
      500: '#757575',
      600: '#616161',
      700: '#424242',
    }
  },
  background: '#f4efe8',
  white: '#FFFFFF',
  error: '#E74C3C',
  success: '#27AE60',
} as const;

export const TYPOGRAPHY = {
  fonts: {
    primary: 'PlayfairDisplay_600SemiBold',
    body: 'Lato_400Regular',
  },
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
} as const;

export const RADIUS = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const;

export const CRAVING_VIBES = [
  { id: 'sweet', label: 'Sweet', emoji: '🍯' },
  { id: 'savory', label: 'Savory', emoji: '🥘' },
  { id: 'salty', label: 'Salty', emoji: '🥨' },
  { id: 'spicy', label: 'Spicy', emoji: '🌶️' },
  { id: 'cold', label: 'Cold', emoji: '🧊' },
  { id: 'comfort', label: 'Comfort', emoji: '🍲' },
  { id: 'light', label: 'Light', emoji: '🥗' },
  { id: 'carby', label: 'Carby', emoji: '🍞' },
] as const;

export const DEFAULT_VIBE = 'comfort' as const;

// Optional refinement shown once a vibe is picked
export const MEAL_OPTIONS = [
  { id: 'high-protein', label: 'High protein' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'vegetarian', label: 'Vegetarian' },
] as const;

// Each selected vibe fans out its own recipe lookups, so cap the selection
// to keep request volume and the dedupe pass bounded. See MAX_ACTIVE_FILTERS
// in LIMITS for the equivalent cap across the wider filter set.
export const MAX_VIBE_SELECTIONS = 3;

export const PRESET_AVERSIONS = [
  { id: 'beef', label: 'Beef', emoji: '🥩' },
  { id: 'pork', label: 'Pork', emoji: '🥓' },
  { id: 'chicken', label: 'Chicken', emoji: '🍗' },
  { id: 'fish', label: 'Fish', emoji: '🐟' },
  { id: 'shellfish', label: 'Shellfish', emoji: '🦐' },
  { id: 'eggs', label: 'Eggs', emoji: '🥚' },
  { id: 'dairy', label: 'Dairy', emoji: '🥛' },
  { id: 'cheese', label: 'Cheese', emoji: '🧀' },
  { id: 'spicy', label: 'Spicy food', emoji: '🌶️' },
  { id: 'fried', label: 'Fried food', emoji: '🍟' },
  { id: 'steamed-veg', label: 'Steamed vegetables', emoji: '🥬' },
  { id: 'coffee', label: 'Coffee', emoji: '☕' },
  { id: 'tea', label: 'Tea', emoji: '🍵' },
  { id: 'garlic', label: 'Garlic', emoji: '🧄' },
  { id: 'onions', label: 'Onions', emoji: '🧅' },
  { id: 'ginger', label: 'Ginger', emoji: '🫚' },
  { id: 'cilantro', label: 'Cilantro', emoji: '🌿' },
  { id: 'tomatoes', label: 'Tomatoes', emoji: '🍅' },
  { id: 'mushrooms', label: 'Mushrooms', emoji: '🍄' },
  { id: 'bananas', label: 'Bananas', emoji: '🍌' },
  { id: 'citrus', label: 'Citrus', emoji: '🍋' },
  { id: 'chocolate', label: 'Chocolate', emoji: '🍫' },
  { id: 'nuts', label: 'Nuts', emoji: '🥜' },
  { id: 'bread', label: 'Bread/Toast', emoji: '🍞' },
  { id: 'rice', label: 'Rice', emoji: '🍚' },
  { id: 'pasta', label: 'Pasta', emoji: '🍝' },
  { id: 'beans', label: 'Beans/Lentils', emoji: '🫘' },
  { id: 'tofu', label: 'Tofu', emoji: '🧊' },
] as const;

export const PRESET_CRAVINGS = [
  { id: 'ice-cream', label: 'Ice Cream', emoji: '🍦' },
  { id: 'chocolate-craving', label: 'Chocolate', emoji: '🍫' },
  { id: 'pickles', label: 'Pickles', emoji: '🥒' },
  { id: 'citrus-craving', label: 'Citrus fruits', emoji: '🍊' },
  { id: 'watermelon', label: 'Watermelon', emoji: '🍉' },
  { id: 'mango', label: 'Mango', emoji: '🥭' },
  { id: 'strawberries', label: 'Strawberries', emoji: '🍓' },
  { id: 'apples', label: 'Apples', emoji: '🍎' },
  { id: 'grapes', label: 'Grapes', emoji: '🍇' },
  { id: 'peanut-butter', label: 'Peanut Butter', emoji: '🥜' },
  { id: 'cheese-craving', label: 'Cheese', emoji: '🧀' },
  { id: 'yogurt', label: 'Yogurt', emoji: '🥣' },
  { id: 'milk', label: 'Milk', emoji: '🥛' },
  { id: 'eggs-craving', label: 'Eggs', emoji: '🥚' },
  { id: 'bacon', label: 'Bacon', emoji: '🥓' },
  { id: 'steak', label: 'Steak', emoji: '🥩' },
  { id: 'sushi', label: 'Sushi', emoji: '🍣' },
  { id: 'ramen', label: 'Ramen', emoji: '🍜' },
  { id: 'pizza', label: 'Pizza', emoji: '🍕' },
  { id: 'burgers', label: 'Burgers', emoji: '🍔' },
  { id: 'tacos', label: 'Tacos', emoji: '🌮' },
  { id: 'burritos', label: 'Burritos', emoji: '🌯' },
  { id: 'pasta-craving', label: 'Pasta', emoji: '🍝' },
  { id: 'mac-cheese', label: 'Mac & Cheese', emoji: '🧀' },
  { id: 'mashed-potatoes', label: 'Mashed Potatoes', emoji: '🥔' },
  { id: 'french-fries', label: 'French Fries', emoji: '🍟' },
  { id: 'chips', label: 'Potato Chips', emoji: '🥔' },
  { id: 'popcorn', label: 'Popcorn', emoji: '🍿' },
  { id: 'crackers', label: 'Crackers', emoji: '🍘' },
  { id: 'cereal', label: 'Cereal', emoji: '🥣' },
  { id: 'pancakes', label: 'Pancakes', emoji: '🥞' },
  { id: 'waffles', label: 'Waffles', emoji: '🧇' },
  { id: 'donuts', label: 'Donuts', emoji: '🍩' },
  { id: 'cookies', label: 'Cookies', emoji: '🍪' },
  { id: 'cake', label: 'Cake', emoji: '🎂' },
  { id: 'brownies', label: 'Brownies', emoji: '🍫' },
  { id: 'lemonade', label: 'Lemonade', emoji: '🍋' },
  { id: 'smoothies', label: 'Smoothies', emoji: '🥤' },
  { id: 'milkshakes', label: 'Milkshakes', emoji: '🥤' },
  { id: 'iced-coffee', label: 'Iced Coffee', emoji: '☕' },
  { id: 'sparkling-water', label: 'Sparkling Water', emoji: '💧' },
] as const;

// Onboarding lists (text-only per the product doc - no emojis here)
export const DIETARY_PREFERENCES = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'mediterranean', label: 'Mediterranean' },
  { id: 'flexitarian', label: 'Flexitarian' },
  { id: 'dairy-free', label: 'Dairy-free' },
  { id: 'gluten-free', label: 'Gluten-free' },
  { id: 'nut-free', label: 'Nut-free' },
  { id: 'egg-free', label: 'Egg-free' },
  { id: 'soy-free', label: 'Soy-free' },
  { id: 'paleo', label: 'Paleo' },
  { id: 'keto', label: 'Keto' },
] as const;

export const NUTRITION_GOALS = [
  { id: 'high-protein', label: 'High protein' },
  { id: 'high-fiber', label: 'High fiber' },
  { id: 'low-carb', label: 'Low carb' },
  { id: 'low-fat', label: 'Low fat' },
  { id: 'low-sugar', label: 'Low sugar' },
  { id: 'balanced-meals', label: 'Balanced meals' },
  { id: 'heart-healthy', label: 'Heart healthy' },
  { id: 'low-sodium', label: 'Low sodium' },
  { id: 'healthy-fats', label: 'Healthy fats' },
] as const;

// Typical pregnancy aversions, text-only for the onboarding list
export const COMMON_AVERSIONS = [
  'Beef', 'Pork', 'Chicken', 'Fish', 'Shellfish', 'Eggs', 'Dairy', 'Cheese',
  'Spicy food', 'Fried food', 'Steamed vegetables', 'Coffee', 'Tea', 'Garlic',
  'Onions', 'Ginger', 'Cilantro', 'Tomatoes', 'Mushrooms', 'Bananas', 'Citrus',
  'Chocolate', 'Nuts', 'Bread', 'Rice', 'Pasta', 'Beans', 'Tofu',
  'Strong smells', 'Leftovers', 'Raw vegetables', 'Sweets',
] as const;

export const STORAGE_KEYS = {
  profile: '@cravish:profile',
  history: '@cravish:history',
  likes: '@cravish:likes',
  guestMode: '@cravish:guest',
  mealdbIngredientsCache: '@cravish:mealdb:ingredients',
  mealdbCategoriesCache: '@cravish:mealdb:categories',
} as const;

// Category to emoji mapping for TheMealDB categories
export const CATEGORY_EMOJIS: Record<string, string> = {
  'Beef': '🥩',
  'Chicken': '🍗',
  'Dessert': '🍰',
  'Lamb': '🐑',
  'Miscellaneous': '🍽️',
  'Pasta': '🍝',
  'Pork': '🥓',
  'Seafood': '🦐',
  'Side': '🥗',
  'Starter': '🥘',
  'Vegan': '🌱',
  'Vegetarian': '🥗',
  'Breakfast': '🍳',
  'Goat': '🐐',
} as const;

// Grocery/snack items for the Grocery tab, tagged by vibe and craving keywords
export const GROCERY_ITEMS = [
  { id: 'dill-pickles', name: 'Dill Pickle Spears', emoji: '🥒', vibes: ['salty'], tags: ['pickle'] },
  { id: 'pickle-chips', name: 'Dill Pickle Chips', emoji: '🥔', vibes: ['salty'], tags: ['pickle', 'chips'] },
  { id: 'peanut-butter', name: 'Creamy Peanut Butter', emoji: '🥜', vibes: ['sweet', 'comfort'], tags: ['peanut'] },
  { id: 'pb-pretzels', name: 'Peanut Butter Pretzels', emoji: '🥨', vibes: ['salty', 'sweet'], tags: ['peanut', 'pretzel'] },
  { id: 'salt-vinegar-chips', name: 'Salt & Vinegar Chips', emoji: '🥔', vibes: ['salty'], tags: ['chips'] },
  { id: 'hot-chips', name: 'Flamin\' Hot Chips', emoji: '🌶️', vibes: ['spicy', 'salty'], tags: ['chips', 'spicy'] },
  { id: 'bbq-chips', name: 'BBQ Chips', emoji: '🍖', vibes: ['salty', 'savory'], tags: ['chips'] },
  { id: 'tortilla-chips-salsa', name: 'Tortilla Chips & Salsa', emoji: '🌮', vibes: ['salty', 'spicy'], tags: ['chips', 'salsa'] },
  { id: 'ice-cream-pint', name: 'Ice Cream Pints', emoji: '🍦', vibes: ['sweet', 'cold'], tags: ['ice cream'] },
  { id: 'frozen-mango', name: 'Frozen Mango Chunks', emoji: '🥭', vibes: ['sweet', 'cold'], tags: ['mango', 'fruit'] },
  { id: 'frozen-grapes', name: 'Grapes (freeze them!)', emoji: '🍇', vibes: ['sweet', 'cold'], tags: ['grape', 'fruit'] },
  { id: 'watermelon', name: 'Watermelon', emoji: '🍉', vibes: ['cold', 'light'], tags: ['watermelon', 'fruit'] },
  { id: 'dark-chocolate', name: 'Dark Chocolate Bar', emoji: '🍫', vibes: ['sweet'], tags: ['chocolate'] },
  { id: 'chocolate-ice-cream', name: 'Chocolate Fudge Ice Cream', emoji: '🍨', vibes: ['sweet', 'cold'], tags: ['chocolate', 'ice cream'] },
  { id: 'strawberries', name: 'Fresh Strawberries', emoji: '🍓', vibes: ['sweet', 'light'], tags: ['strawberr', 'fruit'] },
  { id: 'citrus', name: 'Oranges & Grapefruit', emoji: '🍊', vibes: ['light', 'cold'], tags: ['citrus', 'orange', 'fruit'] },
  { id: 'sharp-cheddar', name: 'Sharp Cheddar Block', emoji: '🧀', vibes: ['savory', 'salty'], tags: ['cheese'] },
  { id: 'string-cheese', name: 'String Cheese', emoji: '🧀', vibes: ['savory', 'light'], tags: ['cheese'] },
  { id: 'crackers', name: 'Buttery Crackers', emoji: '🍘', vibes: ['salty', 'carby'], tags: ['cracker'] },
  { id: 'greek-yogurt', name: 'Greek Yogurt', emoji: '🥣', vibes: ['light', 'cold'], tags: ['yogurt'] },
  { id: 'granola', name: 'Honey Granola', emoji: '🍯', vibes: ['sweet', 'carby'], tags: ['granola', 'cereal'] },
  { id: 'sourdough', name: 'Sourdough Loaf', emoji: '🍞', vibes: ['carby', 'comfort'], tags: ['bread', 'toast'] },
  { id: 'bagels', name: 'Bagels & Cream Cheese', emoji: '🥯', vibes: ['carby', 'comfort'], tags: ['bagel', 'bread', 'cheese'] },
  { id: 'mac-cheese-box', name: 'Mac & Cheese Cups', emoji: '🧀', vibes: ['comfort', 'carby'], tags: ['mac', 'cheese', 'pasta'] },
  { id: 'ramen-cups', name: 'Instant Ramen Cups', emoji: '🍜', vibes: ['comfort', 'savory'], tags: ['ramen', 'noodle'] },
  { id: 'olives', name: 'Kalamata Olives', emoji: '🫒', vibes: ['salty', 'savory'], tags: ['olive'] },
  { id: 'hummus-pretzels', name: 'Hummus & Pretzel Crisps', emoji: '🫓', vibes: ['savory', 'light'], tags: ['hummus', 'pretzel'] },
  { id: 'popcorn', name: 'Movie Butter Popcorn', emoji: '🍿', vibes: ['salty', 'comfort'], tags: ['popcorn'] },
  { id: 'sparkling-water', name: 'Flavored Sparkling Water', emoji: '💧', vibes: ['cold', 'light'], tags: ['sparkling', 'water', 'soda'] },
  { id: 'lemonade', name: 'Fresh Lemonade', emoji: '🍋', vibes: ['cold', 'sweet'], tags: ['lemon', 'citrus', 'drink'] },
  { id: 'ginger-ale', name: 'Ginger Ale', emoji: '🥤', vibes: ['cold'], tags: ['ginger', 'soda', 'nausea'] },
  { id: 'saltines', name: 'Saltine Crackers', emoji: '🍘', vibes: ['salty', 'light', 'carby'], tags: ['cracker', 'nausea'] },
] as const;

export const LIMITS = {
  cravingDescriptionMaxLength: 200,
  maxHistoryEntries: 30,
  maxSuggestions: 10,
  minSuggestions: 3,
} as const;

export const DISCLAIMER = {
  short: 'Ideas only, not medical advice.',
  full: `Crāvish is for inspiration only. It doesn't provide medical advice or guarantee that any food is safe for you. Ingredients and preparation vary by restaurant and recipe. If you have allergies, medical conditions, or questions about what's safe for you in pregnancy, please check labels, ask the restaurant, and talk with your clinician.`,
} as const;

export const ONBOARDING_STEPS = {
  name: 0,
  pregnancy: 1,
  dueDate: 2,
  dietary: 3,
  goals: 4,
  aversions: 5,
  location: 6,
  disclaimer: 7,
} as const;

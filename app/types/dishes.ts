import type { CravingVibe } from './index';

// Tag vocabularies for the six discovery categories in the product doc.
// Keeping these as string unions means a typo in the dataset is a compile
// error rather than a dish that silently never matches a filter.

export type ProteinTag =
  | 'chicken' | 'beef' | 'pork' | 'seafood' | 'vegetarian'
  | 'vegan' | 'tofu' | 'beans-lentils' | 'eggs' | 'turkey';

export type HealthGoalTag =
  | 'high-protein' | 'high-fiber' | 'low-carb' | 'low-calorie'
  | 'heart-healthy' | 'blood-sugar-friendly' | 'mediterranean'
  | 'balanced-meals' | 'dairy-free' | 'gluten-free';

export type TimeEffortTag =
  | 'under-15' | 'under-30' | 'one-pot' | 'sheet-pan' | 'slow-cooker'
  | 'air-fryer' | 'meal-prep' | 'freezer-friendly' | 'pantry-staples';

export type AudienceTag =
  | 'family-friendly' | 'kid-approved' | 'pregnancy-friendly' | 'postpartum'
  | 'baby-led-weaning' | 'date-night' | 'entertaining' | 'single-serving';

/** The signature "what sounds good" category - emotional, not nutritional. */
export type MoodTag =
  | 'comfort-food' | 'fresh-light' | 'cozy' | 'crispy' | 'creamy' | 'spicy'
  | 'savory' | 'sweet' | 'tangy' | 'restaurant-copycat' | 'indulgent'
  | 'refreshing';

export type CuisineTag =
  | 'italian' | 'mexican' | 'american' | 'mediterranean' | 'greek' | 'indian'
  | 'thai' | 'chinese' | 'japanese' | 'korean' | 'vietnamese'
  | 'middle-eastern';

export interface CuratedDish {
  id: string;
  name: string;
  /** Short, appetizing, conversational - shown on the swipe card. */
  description: string;
  /** Shown instead of a photo when aversion mode is on. */
  emoji: string;
  protein: ProteinTag[];
  healthGoals: HealthGoalTag[];
  timeEffort: TimeEffortTag[];
  audience: AudienceTag[];
  mood: MoodTag[];
  cuisine: CuisineTag;
  /** Bridges the catalog to the existing home-screen vibe picker. */
  vibes: CravingVibe[];
  /** Total hands-on + cook time, in minutes. Drives the time filters. */
  minutes: number;
  /** Realistic to get delivered - powers the "Order It" half of discovery. */
  deliverable: boolean;
  /** Common aversion terms this dish contains, for filtering. */
  contains: string[];
  /** Override for MealDB recipe/photo lookup when the name won't match. */
  searchTerm?: string;
}

export interface DishFilters {
  protein?: ProteinTag[];
  healthGoals?: HealthGoalTag[];
  timeEffort?: TimeEffortTag[];
  audience?: AudienceTag[];
  mood?: MoodTag[];
  cuisine?: CuisineTag[];
  vibes?: CravingVibe[];
  /** Free-text search across name and description. */
  query?: string;
  /** Restrict to dishes that can realistically be delivered. */
  deliverableOnly?: boolean;
}

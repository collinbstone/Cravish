export type CravingVibe =
  | 'sweet'
  | 'savory'
  | 'salty'
  | 'spicy'
  | 'cold'
  | 'comfort'
  | 'light'
  | 'carby';

export interface Craving {
  id: string;
  label: string;
  emoji?: string;
  isPreset?: boolean;
}

export interface Aversion {
  id: string;
  label: string;
  emoji?: string;
  intensity: 1 | 2 | 3;
  isPreset?: boolean;
  isInferred?: boolean;
}

export interface DishSuggestion {
  id: string;
  name: string;
  description: string;
  category: string;
  vibe: CravingVibe;
  imageUrl?: string;
}

export interface PlaceResult {
  id: string;
  name: string;
  type: string;
  rating: number;
  distance: string;
  lat: number;
  lng: number;
}

export interface LikedDish extends DishSuggestion {
  likedAt: number;
}

export interface GroceryItem {
  id: string;
  name: string;
  emoji: string;
  vibes: CravingVibe[];
  tags: string[];
}

export type HistoryStatus = 'decided' | 'ate' | 'skipped' | 'unknown';

export interface CravingHistoryEntry {
  id: string;
  timestamp: number;
  vibe: CravingVibe;
  freeText?: string;
  selectedDish: string;
  status: HistoryStatus;
}

export type LocationMode = 'gps' | 'manual';

export interface UserLocation {
  mode: LocationMode;
  coordinates?: {
    lat: number;
    lng: number;
  };
  manualLocation?: string;
}

export interface UserProfile {
  aversions: Aversion[];
  cravings: Craving[];
  location: UserLocation;
  hasCompletedOnboarding: boolean;
  currentOnboardingStep?: number;
  /** Show real food photos; false = aversion mode for queasy days. */
  showFoodPhotos?: boolean;
  /** Collected during onboarding; used for the home greeting. */
  name?: string;
  isPregnant?: boolean;
  /** ISO date string (YYYY-MM-DD) of the due date, pregnancy flow only. */
  dueDate?: string;
  /** Ids from DIETARY_PREFERENCES */
  dietaryPreferences?: string[];
  /** Ids from NUTRITION_GOALS */
  nutritionGoals?: string[];
}

export interface SuggestionRequest {
  /** One or more selected vibes; results are merged and de-duplicated. */
  vibes: CravingVibe[];
  freeText?: string;
  aversions: Aversion[];
  cravings?: Craving[];
  /** Ids from MEAL_OPTIONS (high-protein, vegan, vegetarian). */
  mealOptions?: string[];
  /** Dish names already shown this session; they sort to the back of the deck. */
  excludeNames?: string[];
  timeOfDay: string;
  locale: string;
}

export interface SuggestionResponse {
  dishes: DishSuggestion[];
  source: 'llm' | 'fallback';
}

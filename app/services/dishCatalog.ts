import { CURATED_DISHES } from '../data/dishes';
import type { CuratedDish, DishFilters } from '../types/dishes';
import type { Aversion, DishSuggestion } from '../types';

/** Order filters are relaxed in when a combination is too narrow. */
const RELAX_ORDER: Array<keyof DishFilters> = [
  'timeEffort',
  'cuisine',
  'healthGoals',
  'audience',
  'protein',
  'mood',
];

const FILTER_LABELS: Record<string, string> = {
  timeEffort: 'time',
  cuisine: 'cuisine',
  healthGoals: 'health goals',
  audience: 'who it\'s for',
  protein: 'protein',
  mood: 'mood',
  vibes: 'vibe',
};

export interface CatalogResult {
  dishes: CuratedDish[];
  /** Filters we had to drop to find enough dishes, for honest UI copy. */
  relaxed: string[];
}

class DishCatalogService {
  private matchesTags<T extends string>(dishTags: T[], selected?: T[]): boolean {
    if (!selected || selected.length === 0) return true;
    return selected.some((tag) => dishTags.includes(tag));
  }

  private matchesQuery(dish: CuratedDish, query?: string): boolean {
    const trimmed = query?.trim().toLowerCase();
    if (!trimmed) return true;
    return `${dish.name} ${dish.description} ${dish.cuisine}`
      .toLowerCase()
      .includes(trimmed);
  }

  /** A dish is out if it contains any aversion the user marked strongly. */
  private passesAversions(dish: CuratedDish, aversions: Aversion[]): boolean {
    if (aversions.length === 0) return true;

    const blocked = aversions
      .filter((a) => a.intensity >= 2)
      .map((a) => a.label.toLowerCase());

    if (blocked.length === 0) return true;

    const haystack = [
      dish.name.toLowerCase(),
      dish.description.toLowerCase(),
      ...dish.contains.map((c) => c.toLowerCase()),
    ].join(' ');

    return !blocked.some((term) => haystack.includes(term));
  }

  private applyFilters(dishes: CuratedDish[], filters: DishFilters): CuratedDish[] {
    return dishes.filter(
      (dish) =>
        this.matchesTags(dish.protein, filters.protein) &&
        this.matchesTags(dish.healthGoals, filters.healthGoals) &&
        this.matchesTags(dish.timeEffort, filters.timeEffort) &&
        this.matchesTags(dish.audience, filters.audience) &&
        this.matchesTags(dish.mood, filters.mood) &&
        this.matchesTags([dish.cuisine], filters.cuisine) &&
        this.matchesTags(dish.vibes, filters.vibes) &&
        this.matchesQuery(dish, filters.query) &&
        (!filters.deliverableOnly || dish.deliverable)
    );
  }

  /**
   * How well a dish satisfies the selected filters. Dishes matching more
   * categories rank higher, so a "high protein + under 30 + comfort" pick
   * surfaces dishes that hit all three before ones that hit only one.
   */
  private score(dish: CuratedDish, filters: DishFilters): number {
    let score = 0;
    if (filters.protein?.some((t) => dish.protein.includes(t))) score += 2;
    if (filters.healthGoals?.some((t) => dish.healthGoals.includes(t))) score += 2;
    if (filters.timeEffort?.some((t) => dish.timeEffort.includes(t))) score += 2;
    if (filters.audience?.some((t) => dish.audience.includes(t))) score += 2;
    if (filters.mood?.some((t) => dish.mood.includes(t))) score += 3; // signature category
    if (filters.cuisine?.includes(dish.cuisine)) score += 2;
    if (filters.vibes?.some((t) => dish.vibes.includes(t))) score += 2;
    return score;
  }

  /**
   * Find dishes matching the filters. If too few match, progressively drop
   * the least important filters and report what was relaxed rather than
   * showing an empty screen.
   */
  search(
    filters: DishFilters,
    aversions: Aversion[] = [],
    minResults = 5
  ): CatalogResult {
    const pool = CURATED_DISHES.filter((d) => this.passesAversions(d, aversions));

    let working: DishFilters = { ...filters };
    const relaxed: string[] = [];
    let matches = this.applyFilters(pool, working);

    for (const key of RELAX_ORDER) {
      if (matches.length >= minResults) break;
      const value = working[key];
      if (Array.isArray(value) && value.length > 0) {
        working = { ...working, [key]: undefined };
        relaxed.push(FILTER_LABELS[key] ?? key);
        matches = this.applyFilters(pool, working);
      }
    }

    // Rank against the ORIGINAL filters so relaxed results still lead with
    // the closest matches.
    const ranked = [...matches].sort(
      (a, b) => this.score(b, filters) - this.score(a, filters)
    );

    return { dishes: ranked, relaxed };
  }

  /** Convert catalog entries into the shape the swipe deck already uses. */
  toSuggestions(dishes: CuratedDish[], batchId = Date.now()): DishSuggestion[] {
    return dishes.map((dish, index) => ({
      id: `catalog-${dish.id}-${batchId}-${index}`,
      name: dish.name,
      description: dish.description,
      category: dish.cuisine,
      vibe: dish.vibes[0] ?? 'comfort',
    }));
  }

  getById(id: string): CuratedDish | undefined {
    return CURATED_DISHES.find((d) => d.id === id);
  }

  get size(): number {
    return CURATED_DISHES.length;
  }
}

export const dishCatalog = new DishCatalogService();

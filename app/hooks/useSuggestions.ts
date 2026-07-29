import { useState, useCallback, useEffect } from 'react';
import { suggestionService } from '../services/suggestions';
import { storage } from '../services/storage';
import type { DishSuggestion, Aversion, Craving, CravingVibe } from '../types';
import { LIMITS } from '../constants';

interface UseSuggestionsOptions {
  vibes: CravingVibe[];
  freeText?: string;
  mealOptions?: string[];
}

type SuggestionStatus = 'pending' | 'accepted' | 'declined';

interface SuggestionState {
  suggestion: DishSuggestion;
  status: SuggestionStatus;
}

interface UseSuggestionsResult {
  suggestions: DishSuggestion[];
  suggestionStates: SuggestionState[];
  selectedId: string | null;
  isLoading: boolean;
  error: string | null;
  selectedDish: DishSuggestion | null;
  acceptedSuggestion: DishSuggestion | null;
  acceptedSuggestions: DishSuggestion[];
  hasAcceptedSuggestion: boolean;
  selectDish: (id: string) => void;
  shuffle: () => Promise<void>;
  hideSuggestion: (dish: DishSuggestion) => Promise<void>;
  acceptSuggestion: (dish: DishSuggestion) => void;
  declineSuggestion: (dish: DishSuggestion) => void;
  resetSuggestions: () => void;
  refresh: () => Promise<void>;
}

export const useSuggestions = ({
  vibes,
  freeText,
  mealOptions,
}: UseSuggestionsOptions): UseSuggestionsResult => {
  // Stable primitive for effect/callback deps
  const vibeKey = vibes.join(',');
  const mealOptionKey = (mealOptions ?? []).join(',');
  const [suggestions, setSuggestions] = useState<DishSuggestion[]>([]);
  const [suggestionStates, setSuggestionStates] = useState<SuggestionState[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aversions, setAversions] = useState<Aversion[]>([]);
  const [cravings, setCravings] = useState<Craving[]>([]);

  const selectedDish = suggestions.find(s => s.id === selectedId) || null;
  const acceptedSuggestions = suggestionStates
    .filter(s => s.status === 'accepted')
    .map(s => s.suggestion);
  const acceptedSuggestion = acceptedSuggestions[0] || null;
  const hasAcceptedSuggestion = acceptedSuggestion !== null;

  useEffect(() => {
    loadAversions();
  }, []);

  const loadAversions = async () => {
    try {
      const profile = await storage.getProfile();
      if (profile?.aversions) {
        setAversions(profile.aversions);
      }
      if (profile?.cravings) {
        setCravings(profile.cravings);
      }
    } catch (e) {
      console.error('Error loading aversions:', e);
    }
  };

  const generate = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Read the profile directly so the first batch already respects
      // saved cravings/aversions (state may not have loaded yet on mount).
      const profile = await storage.getProfile();
      const currentAversions = profile?.aversions ?? aversions;
      const currentCravings = profile?.cravings ?? cravings;

      const response = await suggestionService.generateSuggestions({
        vibes,
        freeText: freeText || '',
        aversions: currentAversions,
        cravings: currentCravings,
        mealOptions,
        timeOfDay: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        locale: 'en-US',
      });

      setSuggestions(response.dishes);
      setSuggestionStates(response.dishes.map(dish => ({ suggestion: dish, status: 'pending' as SuggestionStatus })));
      setSelectedId(null);
    } catch (e) {
      console.error('Error generating suggestions:', e);
      setError('Failed to load suggestions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [vibeKey, freeText, mealOptionKey, aversions, cravings]);

  const shuffle = useCallback(async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const profile = await storage.getProfile();

      const response = await suggestionService.generateSuggestions({
        vibes,
        freeText: freeText || '',
        aversions: profile?.aversions ?? aversions,
        cravings: profile?.cravings ?? cravings,
        mealOptions,
        timeOfDay: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        locale: 'en-US',
      });

      const shuffled = suggestionService.shuffleSuggestions(response.dishes);
      setSuggestions(shuffled);
      setSuggestionStates(shuffled.map(dish => ({ suggestion: dish, status: 'pending' as SuggestionStatus })));
      setSelectedId(null);
    } catch (e) {
      console.error('Error shuffling suggestions:', e);
      setError('Failed to refresh suggestions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [vibeKey, freeText, mealOptionKey, aversions, cravings, isLoading]);

  const hideSuggestion = useCallback(async (dish: DishSuggestion) => {
    try {
      const profile = await storage.getProfile();
      const existingAversions = profile?.aversions || [];

      const exists = existingAversions.some(
        a => a.label.toLowerCase() === dish.name.toLowerCase()
      );

      if (!exists) {
        const newAversion: Aversion = {
          id: `inferred-${Date.now()}-${dish.id}`,
          label: dish.name,
          intensity: 3,
          isInferred: true,
        };

        const updatedAversions = [...existingAversions, newAversion];
        await storage.updateProfile({ aversions: updatedAversions });
        setAversions(updatedAversions);

        setSuggestions(prev => prev.filter(s => s.id !== dish.id));

        if (selectedId === dish.id) {
          setSelectedId(null);
        }
      }
    } catch (e) {
      console.error('Error creating inferred aversion:', e);
      setError('Failed to hide suggestion. Please try again.');
    }
  }, [selectedId]);

  const selectDish = useCallback((id: string) => {
    setSelectedId(id);

    const dish = suggestions.find(s => s.id === id);
    if (dish) {
      storage.addHistoryEntry({
        id: `history-${Date.now()}`,
        timestamp: Date.now(),
        vibe: dish.vibe,
        freeText,
        selectedDish: dish.name,
        status: 'decided',
      }).catch(e => console.error('Error saving to history:', e));
    }
  }, [suggestions, freeText]);

  // Liking a dish saves it and keeps the deck going - the user reviews
  // everything they liked once they've swiped through the batch.
  const acceptSuggestion = useCallback((dish: DishSuggestion) => {
    setSuggestionStates(prev =>
      prev.map(state =>
        state.suggestion.id === dish.id
          ? { ...state, status: 'accepted' as SuggestionStatus }
          : state
      )
    );

    storage.addLike(dish).catch(e => console.error('Error saving like:', e));
  }, []);

  const declineSuggestion = useCallback((dish: DishSuggestion) => {
    setSuggestionStates(prev =>
      prev.map(state =>
        state.suggestion.id === dish.id
          ? { ...state, status: 'declined' as SuggestionStatus }
          : state
      )
    );
  }, []);

  const resetSuggestions = useCallback(() => {
    setSuggestionStates(prev =>
      prev.map(state => ({ ...state, status: 'pending' as SuggestionStatus }))
    );
    setSelectedId(null);
  }, []);

  const refresh = useCallback(async () => {
    await loadAversions();
    await generate();
  }, [generate]);

  useEffect(() => {
    if (vibes.length > 0) {
      generate();
    }
  }, [vibeKey, freeText, mealOptionKey]);

  return {
    suggestions,
    suggestionStates,
    selectedId,
    isLoading,
    error,
    selectedDish,
    acceptedSuggestion,
    acceptedSuggestions,
    hasAcceptedSuggestion,
    selectDish,
    shuffle,
    hideSuggestion,
    acceptSuggestion,
    declineSuggestion,
    resetSuggestions,
    refresh,
  };
};

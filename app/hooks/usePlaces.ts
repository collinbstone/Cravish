import { useState, useCallback, useEffect } from 'react';
import { placesService } from '../services/places';
import { storage } from '../services/storage';
import type { PlaceResult, UserLocation, DishSuggestion } from '../types';

interface UsePlacesOptions {
  dish: DishSuggestion;
  enabled?: boolean;
}

interface UsePlacesResult {
  places: PlaceResult[];
  isLoading: boolean;
  error: string | null;
  hasLocation: boolean;
  refresh: () => Promise<void>;
}

const placesCache = new Map<string, PlaceResult[]>();

export const usePlaces = ({
  dish,
  enabled = true,
}: UsePlacesOptions): UsePlacesResult => {
  const [places, setPlaces] = useState<PlaceResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasLocation, setHasLocation] = useState(false);
  const [location, setLocation] = useState<UserLocation | null>(null);

  const cacheKey = `${dish.id}-${dish.category}`;

  const fetchPlaces = useCallback(async () => {
    if (!enabled) return;
    if (!dish) return;

    setIsLoading(true);
    setError(null);

    try {
      const profile = await storage.getProfile();
      const userLocation = profile?.location;

      if (!userLocation) {
        setHasLocation(false);
        setPlaces([]);
        return;
      }

      setHasLocation(true);
      setLocation(userLocation);

      const cached = placesCache.get(cacheKey);
      if (cached) {
        setPlaces(cached);
        setIsLoading(false);
        return;
      }

      const results = await placesService.fetchPlaces(
        dish.name,
        dish.category,
        userLocation
      );

      placesCache.set(cacheKey, results);
      setPlaces(results);
    } catch (e) {
      console.error('Error fetching places:', e);
      setError('Failed to load nearby places');
      setPlaces([]);
    } finally {
      setIsLoading(false);
    }
  }, [dish, enabled, cacheKey]);

  const refresh = useCallback(async () => {
    placesCache.delete(cacheKey);
    await fetchPlaces();
  }, [cacheKey, fetchPlaces]);

  useEffect(() => {
    fetchPlaces();
  }, [fetchPlaces]);

  return {
    places,
    isLoading,
    error,
    hasLocation,
    refresh,
  };
};

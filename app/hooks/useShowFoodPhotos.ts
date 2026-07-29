import { useState, useEffect } from 'react';
import { storage } from '../services/storage';

// Reads the "show food photos" preference. Returns null while loading so
// image components can hold their emoji placeholder instead of flashing a
// photo at someone who has aversion mode on.
// Aversion mode is the default, so photos are off unless explicitly enabled.
export function useShowFoodPhotos(): boolean | null {
  const [showPhotos, setShowPhotos] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    storage.getProfile().then((profile) => {
      if (mounted) {
        setShowPhotos(profile?.showFoodPhotos ?? false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return showPhotos;
}

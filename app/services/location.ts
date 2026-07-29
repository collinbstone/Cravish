import * as Location from 'expo-location';
import type { UserLocation, LocationMode } from '../types';

class LocationService {
  async requestPermission(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  }

  async getCurrentLocation(): Promise<{ lat: number; lng: number } | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  async getUserLocation(mode: LocationMode, manualLocation?: string): Promise<UserLocation> {
    if (mode === 'gps') {
      const hasPermission = await this.requestPermission();
      if (hasPermission) {
        const coordinates = await this.getCurrentLocation();
        if (coordinates) {
          return {
            mode: 'gps',
            coordinates,
          };
        }
      }
    }
    
    return {
      mode: 'manual',
      manualLocation: manualLocation || '',
    };
  }

  isValidZipOrCity(input: string): boolean {
    const trimmed = input.trim();
    if (trimmed.length < 2) return false;
    
    const zipPattern = /^\d{5}(-\d{4})?$/;
    const cityPattern = /^[a-zA-Z\s-]+$/;
    
    return zipPattern.test(trimmed) || cityPattern.test(trimmed);
  }
}

export const locationService = new LocationService();

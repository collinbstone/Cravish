import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';
import type { UserProfile, CravingHistoryEntry, LikedDish, DishSuggestion } from '../types';

class StorageService {
  // Called after local writes so signed-in users sync to the cloud.
  // Set lazily to avoid a circular import with services/sync.
  onWrite: (() => void) | null = null;

  private notifyWrite() {
    this.onWrite?.();
  }

  async getProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.profile);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading profile:', error);
      return null;
    }
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
      this.notifyWrite();
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  }

  async updateProfile(updates: Partial<UserProfile>): Promise<void> {
    const current = await this.getProfile();
    const updated = { ...current, ...updates } as UserProfile;
    await this.saveProfile(updated);
  }

  async getHistory(): Promise<CravingHistoryEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.history);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  }

  async saveHistory(history: CravingHistoryEntry[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
      this.notifyWrite();
    } catch (error) {
      console.error('Error saving history:', error);
    }
  }

  async addHistoryEntry(entry: CravingHistoryEntry): Promise<void> {
    const history = await this.getHistory();
    history.unshift(entry);
    await this.saveHistory(history);
  }

  async updateHistoryEntry(
    id: string,
    updates: Partial<CravingHistoryEntry>
  ): Promise<void> {
    const history = await this.getHistory();
    const index = history.findIndex(h => h.id === id);
    if (index !== -1) {
      history[index] = { ...history[index], ...updates };
      await this.saveHistory(history);
    }
  }

  async deleteHistoryEntry(id: string): Promise<void> {
    const history = await this.getHistory();
    const filtered = history.filter(h => h.id !== id);
    await this.saveHistory(filtered);
  }

  async getLikes(): Promise<LikedDish[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.likes);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading likes:', error);
      return [];
    }
  }

  async saveLikes(likes: LikedDish[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.likes, JSON.stringify(likes));
      this.notifyWrite();
    } catch (error) {
      console.error('Error saving likes:', error);
    }
  }

  // Newest first; re-liking a dish moves it to the top instead of duplicating.
  async addLike(dish: DishSuggestion): Promise<void> {
    const likes = await this.getLikes();
    const filtered = likes.filter(
      (l) => l.name.toLowerCase() !== dish.name.toLowerCase()
    );
    filtered.unshift({ ...dish, likedAt: Date.now() });
    await this.saveLikes(filtered);
  }

  async removeLike(id: string): Promise<void> {
    const likes = await this.getLikes();
    await this.saveLikes(likes.filter((l) => l.id !== id));
  }

  async clearLikes(): Promise<void> {
    await this.saveLikes([]);
  }

  async isGuestMode(): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(STORAGE_KEYS.guestMode)) === 'true';
    } catch {
      return false;
    }
  }

  async setGuestMode(enabled: boolean): Promise<void> {
    try {
      if (enabled) {
        await AsyncStorage.setItem(STORAGE_KEYS.guestMode, 'true');
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.guestMode);
      }
    } catch (error) {
      console.error('Error setting guest mode:', error);
    }
  }

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.profile,
        STORAGE_KEYS.history,
        STORAGE_KEYS.likes,
      ]);
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
}

export const storage = new StorageService();

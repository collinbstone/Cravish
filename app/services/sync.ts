import { supabase } from './supabase';
import { storage } from './storage';

// Syncs the on-device profile/history/likes to a per-user row in Supabase.
// Guests never touch the network; signed-in users get last-write-wins blobs.
class SyncService {
  private userId: string | null = null;
  private pushTimer: ReturnType<typeof setTimeout> | null = null;
  private applyingRemote = false;

  get isActive(): boolean {
    return this.userId !== null && supabase !== null;
  }

  setUser(userId: string | null) {
    this.userId = userId;
    if (!userId && this.pushTimer) {
      clearTimeout(this.pushTimer);
      this.pushTimer = null;
    }
  }

  // On sign-in: if the account already has data, it replaces local state;
  // otherwise the current local state seeds the account.
  async onSignIn(userId: string): Promise<void> {
    if (!supabase) return;
    this.userId = userId;

    try {
      const { data, error } = await supabase
        .from('user_data')
        .select('profile, history, likes')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Sync pull failed:', error.message);
        return;
      }

      if (data && (data.profile || data.history || data.likes)) {
        this.applyingRemote = true;
        try {
          if (data.profile) await storage.saveProfile(data.profile);
          if (data.history) await storage.saveHistory(data.history);
          if (data.likes) await storage.saveLikes(data.likes);
        } finally {
          this.applyingRemote = false;
        }
      } else {
        await this.pushNow();
      }
    } catch (e) {
      console.error('Sync onSignIn error:', e);
    }
  }

  // Debounced push; called by the storage layer after local writes.
  schedulePush(): void {
    if (!this.isActive || this.applyingRemote) return;
    if (this.pushTimer) clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => {
      this.pushNow().catch((e) => console.error('Sync push error:', e));
    }, 2000);
  }

  async pushNow(): Promise<void> {
    if (!supabase || !this.userId) return;

    const [profile, history, likes] = await Promise.all([
      storage.getProfile(),
      storage.getHistory(),
      storage.getLikes(),
    ]);

    const { error } = await supabase.from('user_data').upsert({
      user_id: this.userId,
      profile,
      history,
      likes,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      console.error('Sync push failed:', error.message);
    }
  }
}

export const sync = new SyncService();

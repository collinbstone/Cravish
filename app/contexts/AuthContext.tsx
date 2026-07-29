import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type PropsWithChildren,
} from 'react';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { sync } from '../services/sync';
import { storage } from '../services/storage';

WebBrowser.maybeCompleteAuthSession();

export type OAuthProvider = 'google' | 'facebook';

interface AuthResult {
  error?: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isGuest: boolean;
  isLoading: boolean;
  /** True while the initial cloud pull after sign-in is still running. */
  isSyncing: boolean;
  /** False when Supabase env keys aren't set - only guest mode works then. */
  isCloudEnabled: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signInWithProvider: (provider: OAuthProvider) => Promise<AuthResult>;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  deleteAccount: () => Promise<AuthResult>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  /** True right after the user arrives from a password-reset email link. */
  isPasswordRecovery: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    // Wire the storage layer's write notifications to cloud sync.
    storage.onWrite = () => sync.schedulePush();

    let unsubscribe: (() => void) | undefined;

    const init = async () => {
      setIsGuest(await storage.isGuestMode());

      if (supabase) {
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
        if (data.session) {
          sync.setUser(data.session.user.id);
        }

        const { data: listener } = supabase.auth.onAuthStateChange(
          (event, newSession) => {
            setSession(newSession);
            if (event === 'SIGNED_IN' && newSession) {
              // Block routing until the cloud profile has been pulled so a
              // returning user doesn't get bounced into onboarding.
              setIsSyncing(true);
              sync
                .onSignIn(newSession.user.id)
                .finally(() => setIsSyncing(false));
              storage.setGuestMode(false);
              setIsGuest(false);
            }
            if (event === 'SIGNED_OUT') {
              sync.setUser(null);
            }
            if (event === 'PASSWORD_RECOVERY') {
              // User arrived from a reset-email link; the reset screen
              // watches this flag and lets them set a new password.
              setIsPasswordRecovery(true);
            }
          }
        );
        unsubscribe = () => listener.subscription.unsubscribe();
      }

      setIsLoading(false);
    };

    init();
    return () => unsubscribe?.();
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!supabase) return { error: 'Cloud accounts are not set up yet.' };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message };
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!supabase) return { error: 'Cloud accounts are not set up yet.' };
      const { error } = await supabase.auth.signUp({ email, password });
      return { error: error?.message };
    },
    []
  );

  const signInWithProvider = useCallback(
    async (provider: OAuthProvider): Promise<AuthResult> => {
      if (!supabase) return { error: 'Cloud accounts are not set up yet.' };

      if (Platform.OS === 'web') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: window.location.origin },
        });
        return { error: error?.message };
      }

      // Native: open the provider in a browser session, then adopt the
      // tokens Supabase returns in the redirect URL fragment.
      const redirectTo = Linking.createURL('/');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error || !data?.url) {
        return { error: error?.message ?? 'Could not start sign-in.' };
      }

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success' || !result.url) {
        return result.type === 'cancel' || result.type === 'dismiss'
          ? {}
          : { error: 'Sign-in did not complete.' };
      }

      const fragment = result.url.split('#')[1] ?? '';
      const params = new URLSearchParams(fragment);
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      if (!accessToken || !refreshToken) {
        return { error: 'Sign-in did not return a session.' };
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      return { error: sessionError?.message };
    },
    []
  );

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Cloud accounts are not set up yet.' };
    const redirectTo =
      Platform.OS === 'web' ? `${window.location.origin}/auth/reset` : Linking.createURL('/auth/reset');
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    return { error: error?.message };
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Cloud accounts are not set up yet.' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (!error) setIsPasswordRecovery(false);
    return { error: error?.message };
  }, []);

  // Deletes the auth user via the delete_user() RPC (see SUPABASE_SETUP.md);
  // the user_data row cascades. Local data is wiped so the device is clean.
  const deleteAccount = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: 'Cloud accounts are not set up yet.' };
    const { error } = await supabase.rpc('delete_user');
    if (error) {
      return { error: error.message };
    }
    await storage.clearAll();
    await supabase.auth.signOut();
    await storage.setGuestMode(false);
    setSession(null);
    setIsGuest(false);
    sync.setUser(null);
    return {};
  }, []);

  const continueAsGuest = useCallback(async () => {
    await storage.setGuestMode(true);
    setIsGuest(true);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    await storage.setGuestMode(false);
    setSession(null);
    setIsGuest(false);
    sync.setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isGuest,
        isLoading,
        isSyncing,
        isCloudEnabled: isSupabaseConfigured,
        signInWithEmail,
        signUpWithEmail,
        signInWithProvider,
        resetPassword,
        updatePassword,
        deleteAccount,
        continueAsGuest,
        signOut,
        isPasswordRecovery,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

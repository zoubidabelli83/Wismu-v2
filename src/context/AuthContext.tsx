import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { auth, logOut, refreshFirebaseUser } from '../lib/firebase.ts';
import { authApi, type UserPreferencesRecord } from '../services/api/wismuApi.ts';
import type { AppUserProfile, UpdateProfilePayload } from '../types/auth.ts';
import type { Language, ThemePreference } from '../types/navigation.ts';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: AppUserProfile | null;
  preferences: UserPreferencesRecord | null;
  authLoading: boolean;
  profileLoading: boolean;
  profileError: string | null;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  refreshProfile: () => Promise<AppUserProfile | null>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<AppUserProfile>;
  syncPreferences: (payload: { language?: Language; theme?: ThemePreference }) => Promise<void>;
  refreshVerificationState: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [preferences, setPreferences] = useState<UserPreferencesRecord | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const inFlightProfileRef = useRef<Promise<AppUserProfile | null> | null>(null);

  const loadBackendProfile = useCallback(async (): Promise<AppUserProfile | null> => {
    if (inFlightProfileRef.current) {
      return inFlightProfileRef.current;
    }

    const task = (async (): Promise<AppUserProfile | null> => {
      setProfileLoading(true);
      setProfileError(null);
      try {
        const meRes = await authApi.me();
        let nextPrefs: UserPreferencesRecord | null;
        if (meRes.preferences !== undefined) {
          nextPrefs = meRes.preferences;
        } else {
          const prefRes = await authApi.getPreferences().catch(() => ({ preferences: null }));
          nextPrefs = prefRes.preferences;
        }
        setProfile(meRes.user);
        setPreferences(nextPrefs);
        return meRes.user;
      } catch (err) {
        setProfileError(err instanceof Error ? err.message : 'Unable to load profile.');
        return null;
      } finally {
        setProfileLoading(false);
        inFlightProfileRef.current = null;
      }
    })();

    inFlightProfileRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);

      if (user) {
        void loadBackendProfile();
      } else {
        inFlightProfileRef.current = null;
        setProfile(null);
        setPreferences(null);
        setProfileError(null);
        setProfileLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadBackendProfile]);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload): Promise<AppUserProfile> => {
    const data = await authApi.updateProfile(payload);
    setProfile(data.profile);
    return data.profile;
  }, []);

  const inFlightPrefSyncRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastCompletedPrefKeyRef = useRef<string>('');

  const syncPreferences = useCallback(
    async (payload: { language?: Language; theme?: ThemePreference }): Promise<void> => {
      if (!auth.currentUser) return;
      const mergedKey = `${payload.language ?? preferences?.language ?? ''}:${payload.theme ?? preferences?.theme ?? ''}`;
      if (inFlightPrefSyncRef.current && inFlightPrefSyncRef.current.key === mergedKey) {
        return inFlightPrefSyncRef.current.promise;
      }
      if (
        payload.language !== undefined &&
        payload.theme !== undefined &&
        lastCompletedPrefKeyRef.current === mergedKey
      ) {
        return;
      }
      const syncPromise = authApi
        .updatePreferences(payload)
        .then((res) => {
          setPreferences(res.preferences);
          lastCompletedPrefKeyRef.current = `${res.preferences.language}:${res.preferences.theme}`;
        })
        .finally(() => {
          if (inFlightPrefSyncRef.current?.key === mergedKey) {
            inFlightPrefSyncRef.current = null;
          }
        });
      inFlightPrefSyncRef.current = { key: mergedKey, promise: syncPromise };
      return syncPromise;
    },
    [preferences?.language, preferences?.theme],
  );

  const refreshVerificationState = useCallback(async (): Promise<boolean> => {
    const updated = await refreshFirebaseUser();
    setFirebaseUser(updated);
    if (updated) {
      await loadBackendProfile();
    }
    return Boolean(updated?.emailVerified);
  }, [loadBackendProfile]);

  const signOutUser = useCallback(async (): Promise<void> => {
    await logOut();
    setFirebaseUser(null);
    setProfile(null);
    setPreferences(null);
    setProfileError(null);
    inFlightProfileRef.current = null;
    inFlightPrefSyncRef.current = null;
    lastCompletedPrefKeyRef.current = '';
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      preferences,
      authLoading,
      profileLoading,
      profileError,
      isAuthenticated: Boolean(firebaseUser),
      isEmailVerified: Boolean(firebaseUser?.emailVerified),
      refreshProfile: loadBackendProfile,
      updateProfile,
      syncPreferences,
      refreshVerificationState,
      signOutUser,
    }),
    [
      firebaseUser,
      profile,
      preferences,
      authLoading,
      profileLoading,
      profileError,
      loadBackendProfile,
      updateProfile,
      syncPreferences,
      refreshVerificationState,
      signOutUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}

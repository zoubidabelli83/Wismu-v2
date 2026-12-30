import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_LANGUAGE,
  getLanguageMeta,
  getStudioTranslations,
  isSupportedLanguage,
  TRANSLATIONS,
  type LanguageMeta,
  type StudioTranslations,
  type Translations,
} from '../i18n/index.ts';
import type {
  Language,
  NotificationItem,
  ResolvedTheme,
  ThemePreference,
} from '../types/navigation.ts';

const STORAGE_KEYS = {
  language: 'wismu.pref.language',
  theme: 'wismu.pref.theme',
  sidebarCollapsed: 'wismu.pref.sidebarCollapsed',
} as const;

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'phase-1-ready',
    titleKey: 'phase1ReadyTitle',
    bodyKey: 'phase1ReadyBody',
    timestamp: 'Phase 1',
    category: 'system',
    read: false,
  },
  {
    id: 'backend-deferred',
    titleKey: 'backendPendingTitle',
    bodyKey: 'backendPendingBody',
    timestamp: 'Roadmap',
    category: 'roadmap',
    read: false,
  },
  {
    id: 'rtl-support',
    titleKey: 'multilingualTitle',
    bodyKey: 'multilingualBody',
    timestamp: 'EN · FR · AR',
    category: 'system',
    read: true,
  },
];

interface PreferencesContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: 'ltr' | 'rtl';
  localeMeta: LanguageMeta;
  t: Translations;
  studioT: StudioTranslations;
  themePreference: ThemePreference;
  setThemePreference: (theme: ThemePreference) => void;
  resolvedTheme: ResolvedTheme;
  sidebarDefaultCollapsed: boolean;
  setSidebarDefaultCollapsed: (collapsed: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
  resetPreferences: () => void;
  applyExternalPreferences: (prefs: { language?: Language; theme?: ThemePreference }) => void;
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  restoreNotifications: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readStoredLanguage(): Language {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.language);
    if (isSupportedLanguage(val)) return val;
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_LANGUAGE;
}

function readStoredTheme(): ThemePreference {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.theme);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function readStoredSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === 'true';
  } catch {
    return false;
  }
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(readStoredTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);
  const [sidebarDefaultCollapsed, setSidebarDefaultCollapsedState] = useState<boolean>(
    readStoredSidebarCollapsed,
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readStoredSidebarCollapsed);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const localeMeta = getLanguageMeta(language);
  const dir: 'ltr' | 'rtl' = localeMeta.dir;
  const resolvedTheme: ResolvedTheme =
    themePreference === 'system' ? systemTheme : themePreference;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEYS.language, lang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setThemePreference = useCallback((theme: ThemePreference) => {
    setThemePreferenceState(theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setSidebarDefaultCollapsed = useCallback((collapsed: boolean) => {
    setSidebarDefaultCollapsedState(collapsed);
    setSidebarCollapsed(collapsed);
    try {
      localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, String(collapsed));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const resetPreferences = useCallback(() => {
    setLanguage('en');
    setThemePreference('system');
    setSidebarDefaultCollapsed(false);
  }, [setLanguage, setThemePreference, setSidebarDefaultCollapsed]);

  const applyExternalPreferences = useCallback(
    (prefs: { language?: Language; theme?: ThemePreference }) => {
      if (prefs.language && isSupportedLanguage(prefs.language)) {
        setLanguageState(prefs.language);
        try {
          localStorage.setItem(STORAGE_KEYS.language, prefs.language);
        } catch {
          // Ignore storage errors
        }
      }
      if (prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'system') {
        setThemePreferenceState(prefs.theme);
        try {
          localStorage.setItem(STORAGE_KEYS.theme, prefs.theme);
        } catch {
          // Ignore storage errors
        }
      }
    },
    [],
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const restoreNotifications = useCallback(() => {
    setNotifications(INITIAL_NOTIFICATIONS);
  }, []);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language,
      setLanguage,
      dir,
      localeMeta,
      t: TRANSLATIONS[language],
      studioT: getStudioTranslations(language),
      themePreference,
      setThemePreference,
      resolvedTheme,
      sidebarDefaultCollapsed,
      setSidebarDefaultCollapsed,
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebarCollapsed,
      resetPreferences,
      applyExternalPreferences,
      notifications,
      unreadNotificationCount,
      markAllNotificationsRead,
      markNotificationRead,
      clearNotifications,
      restoreNotifications,
    }),
    [
      language,
      setLanguage,
      dir,
      localeMeta,
      themePreference,
      setThemePreference,
      resolvedTheme,
      sidebarDefaultCollapsed,
      setSidebarDefaultCollapsed,
      sidebarCollapsed,
      toggleSidebarCollapsed,
      resetPreferences,
      applyExternalPreferences,
      notifications,
      unreadNotificationCount,
      markAllNotificationsRead,
      markNotificationRead,
      clearNotifications,
      restoreNotifications,
    ],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}

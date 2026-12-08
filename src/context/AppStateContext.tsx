import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { RecentToolEntry } from '../types/tools';
import {
  STORAGE_KEYS,
  addRecentTool,
  safeReadJSON,
  safeReadString,
  safeWriteJSON,
  safeWriteString,
  toggleFavoriteId,
} from '../lib/storage';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type ThemeMode = ThemePreference;

interface AppStateContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  toggleTheme: () => void;
  setTheme: (mode: ThemePreference) => void;
  favorites: string[];
  isFavorite: (toolId: string) => boolean;
  toggleFavorite: (toolId: string, toolName?: string) => void;
  recents: RecentToolEntry[];
  recordToolVisit: (toolId: string) => void;
  clearRecents: () => void;
  clearLocalToolState: () => void;
  storageWarning: string | null;
  liveAnnouncement: string;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function getInitialThemePreference(): ThemePreference {
  const saved = safeReadString(STORAGE_KEYS.THEME);
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    return saved;
  }
  return 'system';
}

function applyResolvedTheme(resolved: ResolvedTheme) {
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(getInitialThemePreference);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme;

  const [favorites, setFavorites] = useState<string[]>(() => {
    const res = safeReadJSON<string[]>(STORAGE_KEYS.FAVORITES, []);
    if (res.error || !Array.isArray(res.value)) {
      return [];
    }
    return res.value.filter((item): item is string => typeof item === 'string');
  });

  const [recents, setRecents] = useState<RecentToolEntry[]>(() => {
    const res = safeReadJSON<RecentToolEntry[]>(STORAGE_KEYS.RECENTS, []);
    if (res.error || !Array.isArray(res.value)) {
      return [];
    }
    return res.value.filter(
      (entry): entry is RecentToolEntry =>
        Boolean(entry) && typeof entry.toolId === 'string' && typeof entry.visitedAt === 'number'
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    applyResolvedTheme(resolvedTheme);
    const ok = safeWriteString(STORAGE_KEYS.THEME, theme);
    if (!ok) {
      setStorageWarning('Browser storage is unavailable; preferences apply only to this session.');
    }
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((mode: ThemePreference) => {
    setThemeState(mode);
    setLiveAnnouncement(`Theme preference set to ${mode}.`);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemePreference =
        prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light';
      setLiveAnnouncement(`Theme preference set to ${next}.`);
      return next;
    });
  }, []);

  const isFavorite = useCallback((toolId: string) => favorites.includes(toolId), [favorites]);

  const toggleFavorite = useCallback((toolId: string, toolName?: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(toolId);
      const next = toggleFavoriteId(prev, toolId);
      const ok = safeWriteJSON(STORAGE_KEYS.FAVORITES, next);
      if (!ok) {
        setStorageWarning('Unable to save favorites to browser storage.');
      }
      const label = toolName ?? toolId;
      setLiveAnnouncement(exists ? `Removed ${label} from favorites.` : `Added ${label} to favorites.`);
      return next;
    });
  }, []);

  const recordToolVisit = useCallback((toolId: string) => {
    setRecents((prev) => {
      const next = addRecentTool(prev, toolId, Date.now());
      safeWriteJSON(STORAGE_KEYS.RECENTS, next);
      return next;
    });
  }, []);

  const clearRecents = useCallback(() => {
    setRecents([]);
    safeWriteJSON(STORAGE_KEYS.RECENTS, []);
    setLiveAnnouncement('Cleared recently used tools history.');
  }, []);

  const clearLocalToolState = useCallback(() => {
    setFavorites([]);
    setRecents([]);
    setLiveAnnouncement('Cleared saved Wafflekit local data.');
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        theme,
        resolvedTheme,
        toggleTheme,
        setTheme,
        favorites,
        isFavorite,
        toggleFavorite,
        recents,
        recordToolVisit,
        clearRecents,
        clearLocalToolState,
        storageWarning,
        liveAnnouncement,
      }}
    >
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}

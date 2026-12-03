import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ACCENT_PRESETS,
  AccentColorId,
  THEME_STORAGE_KEY,
  ThemeMode,
} from '../config/theme';

interface ThemeState {
  mode: ThemeMode;
  accent: AccentColorId;
  sidebarCollapsed: boolean;
}

interface ThemeContextValue extends ThemeState {
  resolvedTheme: 'light' | 'dark';
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setAccent: (accent: AccentColorId) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
}

const DEFAULT_THEME: ThemeState = {
  mode: 'light',
  accent: 'cobalt',
  sidebarCollapsed: false,
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ThemeState>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_THEME, ...(JSON.parse(saved) as Partial<ThemeState>) };
      }
    } catch {
      // Fallback to default
    }
    return DEFAULT_THEME;
  });

  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    state.mode === 'system' ? (systemDark ? 'dark' : 'light') : state.mode;

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const preset = ACCENT_PRESETS[state.accent] ?? ACCENT_PRESETS.cobalt;
    const isDark = resolvedTheme === 'dark';
    root.style.setProperty('--np-accent', isDark ? preset.darkHex : preset.lightHex);
    root.style.setProperty(
      '--np-accent-hover',
      isDark ? preset.darkHoverHex : preset.lightHoverHex
    );
    root.style.setProperty(
      '--np-accent-contrast',
      state.accent === 'slate' && isDark ? '#0f172a' : '#ffffff'
    );
  }, [resolvedTheme, state.accent]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const setMode = (mode: ThemeMode) => setState((prev) => ({ ...prev, mode }));
  const toggleMode = () =>
    setState((prev) => ({
      ...prev,
      mode: resolvedTheme === 'dark' ? 'light' : 'dark',
    }));
  const setAccent = (accent: AccentColorId) =>
    setState((prev) => ({ ...prev, accent }));
  const setSidebarCollapsed = (sidebarCollapsed: boolean) =>
    setState((prev) => ({ ...prev, sidebarCollapsed }));
  const toggleSidebar = () =>
    setState((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));

  return (
    <ThemeContext.Provider
      value={{
        ...state,
        resolvedTheme,
        setMode,
        toggleMode,
        setAccent,
        setSidebarCollapsed,
        toggleSidebar,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

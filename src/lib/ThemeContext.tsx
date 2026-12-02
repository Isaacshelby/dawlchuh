import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_TABLE_THEME,
  TableThemeId,
  isTableThemeId,
} from './theme/themes';

const STORAGE_KEY = 'dawlchuh.tableTheme';

interface ThemeContextValue {
  theme: TableThemeId;
  setTheme: (next: TableThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): TableThemeId {
  if (typeof window === 'undefined') return DEFAULT_TABLE_THEME;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isTableThemeId(stored)) return stored;
  } catch {
    // Ignore storage read failures
  }
  return DEFAULT_TABLE_THEME;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<TableThemeId>(readInitialTheme);

  const setTheme = useCallback((next: TableThemeId) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write failures
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-table-theme', theme);
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTableTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTableTheme must be used within a ThemeProvider');
  }
  return ctx;
}

import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'rf-theme';
const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

function normalizeTheme(value) {
  return ['light', 'dark', 'system'].includes(value) ? value : 'light';
}

export function ThemeProvider({ children }) {
  const [themePreference, setThemePreference] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      return normalizeTheme(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return 'light';
    }
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.matchMedia?.(COLOR_SCHEME_QUERY)?.matches),
  );

  const theme = themePreference === 'system'
    ? systemDark ? 'dark' : 'light'
    : themePreference;

  useEffect(() => {
    const media = window.matchMedia?.(COLOR_SCHEME_QUERY);
    const updateScheme = () => setSystemDark(Boolean(media?.matches));
    const syncPreference = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setThemePreference(normalizeTheme(event.newValue));
      }
    };

    updateScheme();
    media?.addEventListener('change', updateScheme);
    window.addEventListener('storage', syncPreference);
    return () => {
      media?.removeEventListener('change', updateScheme);
      window.removeEventListener('storage', syncPreference);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  function setTheme(value) {
    const preference = normalizeTheme(value);
    setThemePreference(preference);
    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Theme still applies for this session.
    }
  }

  function toggleTheme() {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }

  return (
    <ThemeContext.Provider value={{ theme, themePreference, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

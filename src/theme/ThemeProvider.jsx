import { createContext, useState, useCallback, useEffect } from 'react';

/**
 * React context holding the current theme and a toggle function.
 *
 * @type {React.Context<{ theme: 'dark' | 'light', toggleTheme: () => void } | null>}
 */
export const ThemeContext = createContext(null);

const STORAGE_KEY = 'ws_theme';

/**
 * Resolve the initial theme before React hydrates.
 *
 * Priority: localStorage saved preference → OS prefers-color-scheme → 'dark'.
 *
 * @returns {'dark' | 'light'}
 */
function getInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
  } catch {
    // localStorage unavailable (private browsing, SSR) — fall through.
  }

  if (window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }

  return 'dark';
}

/**
 * Apply the theme data attribute to the document root synchronously.
 *
 * @param {'dark' | 'light'} theme
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * ThemeProvider — wraps the app and supplies theme context.
 *
 * On mount it reads the saved preference (or OS default), applies it to
 * `<html data-theme="...">`, and exposes `theme` + `toggleTheme` to the
 * entire component tree via React context.
 *
 * @param {{ children: import('react').ReactNode }} props
 * @returns {JSX.Element}
 */
export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // Sync the data-theme attribute whenever theme changes.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  /**
   * Toggle between 'dark' and 'light', persisting the choice.
   */
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Silently ignore storage failures.
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

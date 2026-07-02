import { useContext } from 'react';
import { ThemeContext } from './ThemeProvider';

/**
 * Custom hook to access the current theme and toggle function.
 *
 * Must be used inside a {@link ThemeProvider} — throws if called outside one.
 *
 * @returns {{ theme: 'dark' | 'light', toggleTheme: () => void }}
 */
export function useTheme() {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error(
      'useTheme() must be used inside a <ThemeProvider>. ' +
        'Wrap your app root with <ThemeProvider> from src/theme/ThemeProvider.',
    );
  }

  return context;
}

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ColorSchemeName } from 'react-native';
import { useColorScheme } from 'react-native';
import { loadStoredColorMode, saveStoredColorMode } from '../storage/themeModeStorage';
import { createTheme } from './theme';
import type { Theme } from './types';

export type ColorMode = 'light' | 'dark' | 'system';

type ThemeContextValue = {
  theme: Theme;
  /** Resolved scheme after applying user preference + system. */
  resolvedScheme: 'light' | 'dark';
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleLightDark: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: React.ReactNode;
  /** Initial mode; default follows system. */
  initialColorMode?: ColorMode;
};

export function ThemeProvider({
  children,
  initialColorMode = 'system',
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [colorMode, setColorModeState] = useState<ColorMode>(initialColorMode);

  useEffect(() => {
    void loadStoredColorMode().then(stored => {
      if (stored) {
        setColorModeState(stored);
      }
    });
  }, []);

  const resolvedScheme = useMemo((): 'light' | 'dark' => {
    if (colorMode === 'system') {
      return systemScheme === 'dark' ? 'dark' : 'light';
    }
    return colorMode;
  }, [colorMode, systemScheme]);

  const theme = useMemo(() => createTheme(resolvedScheme), [resolvedScheme]);

  const setColorMode = useCallback((mode: ColorMode) => {
    setColorModeState(mode);
    void saveStoredColorMode(mode);
  }, []);

  const toggleLightDark = useCallback(() => {
    setColorModeState(prev => {
      if (prev === 'system') {
        const current = systemScheme === 'dark' ? 'dark' : 'light';
        return current === 'dark' ? 'light' : 'dark';
      }
      return prev === 'dark' ? 'light' : 'dark';
    });
  }, [systemScheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedScheme,
      colorMode,
      setColorMode,
      toggleLightDark,
    }),
    [theme, resolvedScheme, colorMode, setColorMode, toggleLightDark],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * Full theme object (colors, spacing, typography, radii).
 */
export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx.theme;
}

/**
 * Access theme controls (system / light / dark toggle).
 */
export function useThemeMode(): Omit<ThemeContextValue, 'theme'> {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeMode must be used within ThemeProvider');
  }
  const { resolvedScheme, colorMode, setColorMode, toggleLightDark } = ctx;
  return { resolvedScheme, colorMode, setColorMode, toggleLightDark };
}

/** For adapters that need RN ColorSchemeName */
export function useResolvedColorScheme(): ColorSchemeName {
  const { resolvedScheme } = useThemeMode();
  return resolvedScheme;
}

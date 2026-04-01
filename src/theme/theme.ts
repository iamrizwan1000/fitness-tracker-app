import { colorsConfig } from './colors.config';
import { radii } from './radii';
import { screenLayout } from './screenLayout';
import { spacing } from './spacing';
import { typographyScale } from './typography';
import type { Theme } from './types';

const focusRingWidth = 2;

export function createTheme(scheme: 'light' | 'dark'): Theme {
  return {
    colors: colorsConfig[scheme],
    spacing,
    radii,
    typography: typographyScale,
    layout: screenLayout,
    focusRingWidth,
    isDark: scheme === 'dark',
  };
}

export const lightTheme = createTheme('light');
export const darkTheme = createTheme('dark');

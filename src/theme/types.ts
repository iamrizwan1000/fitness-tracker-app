import type { ThemeColors } from './colors.config';
import type { radii } from './radii';
import type { ScreenLayoutTokens } from './screenLayout';
import type { spacing } from './spacing';
import type { typographyScale } from './typography';

export type Theme = {
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typographyScale;
  layout: ScreenLayoutTokens;
  /**
   * Focus/highlight ring used around inputs and toggles (width in px).
   */
  focusRingWidth: number;
  isDark: boolean;
};

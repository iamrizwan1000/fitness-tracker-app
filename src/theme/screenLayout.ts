import { spacing } from './spacing';

/**
 * Layout contract (fitness / wellness app):
 *
 * - **Canvas** (`theme.colors.background`): full-screen warm base. Never put primary text directly
 *   on busy patterns; use `ScreenContent` + cards/panels.
 * - **Panels**: use `SurfaceCard` — `elevated` for hero/forms, `flat` for lists, `inset` for grouped stats.
 * - **Inputs**: default `filled` (floating soft tile). Use `outlined` on dense settings screens.
 */
export const screenLayout = {
  paddingHorizontal: spacing.lg,
  paddingVertical: spacing.xxl,
  contentMaxWidth: 560,
  inputMinHeight: 52,
  defaultInputVariant: 'filled' as const,
} as const;

export type ScreenLayoutTokens = typeof screenLayout;

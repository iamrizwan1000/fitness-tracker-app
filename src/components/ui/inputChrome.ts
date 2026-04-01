import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import type { Theme } from '../../theme';

export type InputVariant = 'filled' | 'outlined';

type ChromeOpts = {
  theme: Theme;
  variant: InputVariant;
  focused: boolean;
  error: boolean;
  minHeight?: number;
};

/**
 * Shared chrome for TextField / TextArea.
 * - **filled** (default): soft “floating” pill — no border at rest, light shadow, focus ring.
 * - **outlined**: classic bordered field (settings / dense UIs).
 */
export function getInputChromeStyle({
  theme,
  variant,
  focused,
  error,
  minHeight: minHeightOverride,
}: ChromeOpts): ViewStyle {
  const ringColor = error ? theme.colors.danger : theme.colors.focusRing;
  const minH = minHeightOverride ?? theme.layout.inputMinHeight;

  if (variant === 'outlined') {
    return {
      backgroundColor: theme.colors.inputBackground,
      borderColor: error
        ? theme.colors.danger
        : focused
          ? theme.colors.inputBorderFocused
          : theme.colors.inputBorder,
      borderWidth: focused || error ? theme.focusRingWidth : StyleSheet.hairlineWidth,
      borderRadius: theme.radii.lg,
      shadowColor: focused && !error ? ringColor : undefined,
      shadowOffset: focused && !error ? { width: 0, height: 0 } : undefined,
      shadowOpacity: focused && !error ? 0.2 : 0,
      shadowRadius: focused && !error ? 6 : 0,
      elevation: focused && !error ? 2 : 0,
      minHeight: minH,
    };
  }

  const elevated =
    focused && !error
      ? {
          shadowOpacity: theme.isDark ? 0.32 : 0.14,
          shadowRadius: 16,
          elevation: 4,
        }
      : {
          shadowOpacity: theme.isDark ? 0.22 : 0.08,
          shadowRadius: 12,
          elevation: 2,
        };

  return {
    backgroundColor: theme.colors.inputFill,
    borderWidth: error || focused ? theme.focusRingWidth : 0,
    borderColor: error
      ? theme.colors.danger
      : focused
        ? theme.colors.inputBorderFocused
        : 'transparent',
    borderRadius: theme.radii.lg,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    ...elevated,
    minHeight: minH,
  };
}

export const inputTypography = (theme: Theme): Pick<TextStyle, 'fontSize' | 'color'> => ({
  fontSize: theme.typography.body.fontSize,
  color: theme.colors.textPrimary,
});

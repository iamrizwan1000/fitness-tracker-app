import React from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { useTheme } from '../../theme';
import type { typographyScale } from '../../theme/typography';

export type AppTextVariant = keyof typeof typographyScale;

export type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  color?:
    | 'primary'
    | 'secondary'
    | 'muted'
    | 'inverse'
    | 'accent'
    | 'danger'
    | 'success'
    | 'warning';
};

const COLOR_MAP = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  muted: 'textMuted',
  inverse: 'textInverse',
  accent: 'accent',
  danger: 'danger',
  success: 'success',
  warning: 'warning',
} as const;

export function AppText({
  variant = 'body',
  color = 'primary',
  style,
  children,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const scale = theme.typography[variant];
  const colorKey = COLOR_MAP[color];
  const textColor =
    color === 'danger' || color === 'success' || color === 'warning' || color === 'accent'
      ? theme.colors[colorKey]
      : theme.colors[colorKey as keyof typeof theme.colors];

  return (
    <Text
      style={[
        styles.base,
        {
          fontSize: scale.fontSize,
          lineHeight: scale.lineHeight,
          fontWeight: scale.fontWeight,
          letterSpacing: 'letterSpacing' in scale ? scale.letterSpacing : undefined,
          color: textColor,
        },
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {},
});

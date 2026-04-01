import React from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../../theme';

export type SurfaceCardVariant = 'elevated' | 'flat' | 'inset';

export type SurfaceCardProps = ViewProps & {
  children: React.ReactNode;
  /**
   * `elevated` — primary cards (soft float, minimal border).
   * `flat` — nested rows / forms (clean white on canvas).
   * `inset` — quiet metrics (soft tint, no shadow).
   */
  variant?: SurfaceCardVariant;
};

export function SurfaceCard({
  children,
  variant = 'elevated',
  style,
  ...rest
}: SurfaceCardProps) {
  const theme = useTheme();

  if (variant === 'elevated') {
    const borderTint = theme.isDark ? theme.colors.border : 'rgba(26, 34, 31, 0.07)';
    return (
      <View
        style={[
          styles.fill,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderRadius: theme.radii.xl,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: borderTint,
            padding: theme.spacing.xxl,
            ...Platform.select({
              ios: {
                shadowColor: '#0D1210',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: theme.isDark ? 0.45 : 0.07,
                shadowRadius: 14,
              },
              default: {
                elevation: 3,
              },
            }),
          },
          style,
        ]}
        {...rest}>
        {children}
      </View>
    );
  }

  if (variant === 'flat') {
    return (
      <View
        style={[
          styles.fill,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderRadius: theme.radii.lg,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
            padding: theme.spacing.xl,
          },
          style,
        ]}
        {...rest}>
        {children}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.fill,
        {
          backgroundColor: theme.colors.surfaceSoft,
          borderRadius: theme.radii.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          padding: theme.spacing.xl,
        },
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    width: '100%',
  },
});

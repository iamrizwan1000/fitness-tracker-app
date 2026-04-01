import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../../theme';

export type SurfaceCardVariant = 'elevated' | 'flat' | 'inset';

export type SurfaceCardProps = ViewProps & {
  children: React.ReactNode;
  /**
   * `elevated` — forms, summaries (soft shadow).
   * `flat` — list rows, secondary blocks (hairline border).
   * `inset` — grouped metrics / quiet sections (muted fill, no shadow).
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
    return (
      <View
        style={[
          styles.fill,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderRadius: theme.radii.xl,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
            padding: theme.spacing.xxl,
            shadowColor: '#0D1210',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: theme.isDark ? 0.45 : 0.08,
            shadowRadius: 20,
            elevation: 4,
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
          backgroundColor: theme.colors.primaryMuted,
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

import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'style'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  style,
  children,
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const { baseBg, pressedBg, borderColor, textColor } = useMemo(() => {
    const c = theme.colors;
    switch (variant) {
      case 'primary':
        return {
          baseBg: c.primary,
          pressedBg: c.primaryPressed,
          borderColor: 'transparent',
          textColor: c.onPrimary,
        };
      case 'secondary':
        return {
          baseBg: c.secondary,
          pressedBg: c.secondaryPressed,
          borderColor: 'transparent',
          textColor: c.onSecondary,
        };
      case 'outline':
        return {
          baseBg: 'transparent',
          pressedBg: c.accentMuted,
          borderColor: c.borderStrong,
          textColor: c.accent,
        };
      case 'ghost':
        return {
          baseBg: 'transparent',
          pressedBg: c.secondaryMuted,
          borderColor: 'transparent',
          textColor: c.accent,
        };
      default:
        return {
          baseBg: c.primary,
          pressedBg: c.primaryPressed,
          borderColor: 'transparent',
          textColor: c.onPrimary,
        };
    }
  }, [theme.colors, variant]);

  const paddingV =
    size === 'sm' ? theme.spacing.sm : size === 'lg' ? theme.spacing.lg : theme.spacing.md;
  const paddingH =
    size === 'sm' ? theme.spacing.md : size === 'lg' ? theme.spacing.xxl : theme.spacing.lg;
  const minHeight = size === 'sm' ? 40 : size === 'lg' ? 52 : 46;

  const labelSize = size === 'sm' ? 'bodySmall' : 'body';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed && !isDisabled ? pressedBg : baseBg,
          borderColor,
          borderWidth: variant === 'outline' ? theme.focusRingWidth : 0,
          paddingVertical: paddingV,
          paddingHorizontal: paddingH,
          minHeight,
          borderRadius: theme.radii.lg,
          opacity: isDisabled ? 0.55 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : typeof children === 'string' ? (
        <AppText
          variant={labelSize}
          style={{ color: textColor, fontWeight: theme.typography.label.fontWeight }}>
          {children}
        </AppText>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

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

/** Built-in left icons; pass a node for a custom icon. */
export type ButtonLeftIcon = 'chevron-back' | React.ReactNode;

export type ButtonProps = Omit<PressableProps, 'style'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Renders before the label; `'chevron-back'` matches label color and size. */
  leftIcon?: ButtonLeftIcon;
  /** Only the icon is shown (use with `leftIcon` + `accessibilityLabel`). */
  iconOnly?: boolean;
  children?: React.ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  style,
  leftIcon,
  iconOnly = false,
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

  const leftIconNode = useMemo(() => {
    if (leftIcon == null) return null;
    if (leftIcon === 'chevron-back') {
      const chevronSize = iconOnly
        ? size === 'sm'
          ? 20
          : size === 'lg'
            ? 24
            : 22
        : size === 'sm'
          ? 18
          : size === 'lg'
            ? 22
            : 20;
      const lineHeight = chevronSize + 4;
      return (
        <AppText
          variant={labelSize}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={{
            color: textColor,
            fontSize: chevronSize,
            fontWeight: '700',
            lineHeight,
            textAlign: 'center',
            marginRight: iconOnly ? 0 : 4,
            letterSpacing: 0,
          }}>
          ←
        </AppText>
      );
    }
    return leftIcon;
  }, [iconOnly, labelSize, leftIcon, size, textColor]);

  const labelWeight = theme.typography.label.fontWeight;

  const padH = iconOnly ? Math.max(paddingV, theme.spacing.md) : paddingH;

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
          paddingHorizontal: padH,
          minHeight,
          minWidth: iconOnly ? minHeight : undefined,
          borderRadius: theme.radii.lg,
          opacity: isDisabled ? (iconOnly ? 0.9 : 0.55) : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : iconOnly && leftIconNode ? (
        leftIconNode
      ) : typeof children === 'string' ? (
        <>
          {leftIconNode}
          <AppText variant={labelSize} style={{ color: textColor, fontWeight: labelWeight }}>
            {children}
          </AppText>
        </>
      ) : (
        <>
          {leftIconNode}
          {children}
        </>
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

import type { LucideIcon } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../../theme';

export type IconBubbleSize = 'sm' | 'md' | 'lg';

/** Visual weight: primary (brand mint), warm (accent / streak), muted (neutral chips). */
export type IconBubbleTone = 'primary' | 'warm' | 'muted';

const BUBBLE_PX: Record<IconBubbleSize, number> = {
  sm: 40,
  md: 48,
  lg: 56,
};

const ICON_PX: Record<IconBubbleSize, number> = {
  sm: 19,
  md: 22,
  lg: 26,
};

export type IconBubbleProps = Omit<ViewProps, 'children'> & {
  icon: LucideIcon;
  size?: IconBubbleSize;
  tone?: IconBubbleTone;
  /** Overrides tone-derived icon stroke color. */
  iconColor?: string;
};

export function IconBubble({
  icon: Icon,
  size = 'md',
  tone = 'primary',
  iconColor,
  style,
  ...rest
}: IconBubbleProps) {
  const theme = useTheme();
  const dim = BUBBLE_PX[size];
  const stroke = ICON_PX[size];

  const { backgroundColor, color } = useMemo(() => {
    if (iconColor) {
      return {
        backgroundColor:
          tone === 'warm'
            ? theme.colors.accentMuted
            : tone === 'muted'
              ? theme.colors.surfaceSoft
              : theme.colors.primaryMuted,
        color: iconColor,
      };
    }
    switch (tone) {
      case 'warm':
        return { backgroundColor: theme.colors.accentMuted, color: theme.colors.accent };
      case 'muted':
        return { backgroundColor: theme.colors.surfaceSoft, color: theme.colors.textSecondary };
      default:
        return { backgroundColor: theme.colors.primaryMuted, color: theme.colors.primary };
    }
  }, [iconColor, tone, theme.colors]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.base,
        {
          width: dim,
          height: dim,
          borderRadius: theme.radii.full,
          backgroundColor,
        },
        style,
      ]}
      {...rest}>
      <Icon size={stroke} color={color} strokeWidth={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText, Heading } from '../ui';
import { IconBubble, type IconBubbleTone } from '../ui/IconBubble';
import { SurfaceCard } from './SurfaceCard';

type Props = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  metaLine?: string;
  style?: ViewStyle;
  iconTone?: IconBubbleTone;
};

/**
 * In-screen hero when the stack title is already set — avoids duplicating a second large heading.
 */
export function ScreenHeroCard({ icon, title, subtitle, metaLine, style, iconTone = 'primary' }: Props) {
  const theme = useTheme();

  return (
    <SurfaceCard variant="elevated" style={[styles.card, style]}>
      <View style={styles.row}>
        <IconBubble icon={icon} size="md" tone={iconTone} />
        <View style={[styles.textCol, { gap: theme.spacing.xs }]}>
          <Heading level="h3" style={{ color: theme.colors.textPrimary }}>
            {title}
          </Heading>
          {subtitle ? (
            <AppText variant="bodySmall" color="secondary">
              {subtitle}
            </AppText>
          ) : null}
          {metaLine ? (
            <AppText variant="caption" color="muted">
              {metaLine}
            </AppText>
          ) : null}
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
});

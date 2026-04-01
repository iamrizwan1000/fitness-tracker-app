import { Dumbbell, ListTree, Sparkles, Target } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import type { PlanItemType } from '../../api/dailyLoopApi';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import { AppText, Button, Heading } from '../ui';

export type TodayPlanItemCardProps = {
  itemType: PlanItemType;
  /** Staggered entrance: 0, 1, 2 … */
  index: number;
  title: string;
  subtitle: string | null;
  stepLabel: string;
  typeLabel: string;
  done: boolean;
  busy: boolean;
  markCompleteLabel: string;
  finishedLabel: string;
  logLabel: string | null;
  onMarkDone: () => void;
  onLog?: () => void;
};

function headerVisuals(type: PlanItemType, theme: ReturnType<typeof useTheme>) {
  switch (type) {
    case 'Workout':
      return {
        Icon: Dumbbell,
        headerBg: theme.colors.primaryMuted,
        iconBg: theme.colors.surfaceElevated,
        iconColor: theme.colors.primary,
        blurb: copy.home.planCardBlurbWorkout,
      };
    case 'Habit':
      return {
        Icon: Sparkles,
        headerBg: theme.colors.accentMuted,
        iconBg: theme.colors.surfaceElevated,
        iconColor: theme.colors.accent,
        blurb: copy.home.planCardBlurbHabit,
      };
    case 'Focus':
      return {
        Icon: Target,
        headerBg: theme.colors.secondaryMuted,
        iconBg: theme.colors.surfaceElevated,
        iconColor: theme.colors.secondary,
        blurb: copy.home.planCardBlurbFocus,
      };
    default:
      return {
        Icon: Target,
        headerBg: theme.colors.surfaceSoft,
        iconBg: theme.colors.surfaceElevated,
        iconColor: theme.colors.textSecondary,
        blurb: '',
      };
  }
}

export function TodayPlanItemCard({
  itemType,
  index,
  title,
  subtitle,
  stepLabel,
  typeLabel,
  done,
  busy,
  markCompleteLabel,
  finishedLabel,
  logLabel,
  onMarkDone,
  onLog,
}: TodayPlanItemCardProps) {
  const theme = useTheme();
  const { Icon, headerBg, iconBg, iconColor, blurb } = headerVisuals(itemType, theme);

  const entrance = useSharedValue(0);
  const donePulse = useSharedValue(done ? 1 : 0);

  useEffect(() => {
    const delay = Math.min(index, 5) * 85;
    entrance.value = 0;
    entrance.value = withDelay(
      delay,
      withTiming(1, { duration: 440, easing: Easing.out(Easing.cubic) }),
    );
  }, [index, entrance]);

  useEffect(() => {
    donePulse.value = withTiming(done ? 1 : 0, { duration: 280, easing: Easing.out(Easing.cubic) });
  }, [done, donePulse]);

  const shellStyle = useAnimatedStyle(() => {
    'worklet';
    const scale = 0.985 + donePulse.value * 0.015;
    return {
      opacity: entrance.value,
      transform: [{ translateY: (1 - entrance.value) * 20 }, { scale }],
    };
  });

  const floatStyle = Platform.select({
    ios: {
      shadowColor: '#1A221F',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: theme.isDark ? 0.4 : 0.1,
      shadowRadius: 28,
    },
    default: {
      elevation: 8,
      shadowColor: '#1A221F',
    },
  });

  return (
    <Animated.View
      style={[
        styles.floatOuter,
        floatStyle,
        shellStyle,
        {
          backgroundColor: theme.colors.surfaceElevated,
          borderRadius: theme.radii.xl,
          borderColor: theme.isDark ? theme.colors.border : 'rgba(26, 34, 31, 0.07)',
        },
      ]}>
      <View style={{ backgroundColor: headerBg, padding: theme.spacing.lg }}>
        <View style={styles.headerRow}>
          <View
            style={[
              styles.iconBadge,
              {
                backgroundColor: iconBg,
                borderColor: theme.colors.border,
              },
            ]}>
            <Icon size={24} color={iconColor} strokeWidth={2} />
          </View>
          <View style={styles.headerTextCol}>
            <AppText variant="overline" color="secondary" style={styles.typeUpper}>
              {typeLabel}
            </AppText>
            <AppText variant="bodySmall" color="secondary" style={styles.blurb}>
              {blurb}
            </AppText>
            <AppText variant="caption" color="muted" style={{ marginTop: 6 }}>
              {stepLabel}
            </AppText>
          </View>
          {done ? (
            <View
              style={[
                styles.doneCapsule,
                {
                  backgroundColor: theme.colors.successMuted,
                  borderRadius: theme.radii.full,
                },
              ]}>
              <AppText variant="caption" style={{ color: theme.colors.success, fontWeight: '700' }}>
                {finishedLabel}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>

      <View
        style={{
          height: StyleSheet.hairlineWidth,
          backgroundColor: theme.colors.border,
          opacity: theme.isDark ? 0.5 : 0.85,
        }}
      />

      <View style={{ padding: theme.spacing.xl, gap: theme.spacing.md }}>
        <Heading level="h3" style={{ color: theme.colors.textPrimary, letterSpacing: -0.35 }}>
          {title}
        </Heading>

        {subtitle ? (
          <View style={[styles.detailRow, { gap: theme.spacing.sm }]}>
            <ListTree
              size={18}
              color={theme.colors.textMuted}
              strokeWidth={2}
              style={styles.detailIcon}
            />
            <AppText variant="bodySmall" color="secondary" style={styles.detailText}>
              {subtitle}
            </AppText>
          </View>
        ) : null}

        <View style={[styles.actions, { gap: theme.spacing.sm, marginTop: theme.spacing.sm }]}>
          {!done ? (
            <Button
              variant="primary"
              size="md"
              fullWidth
              disabled={busy}
              loading={busy}
              onPress={onMarkDone}>
              {markCompleteLabel}
            </Button>
          ) : null}
          {logLabel && onLog ? (
            <Button variant={done ? 'secondary' : 'outline'} size="md" fullWidth onPress={onLog}>
              {logLabel}
            </Button>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floatOuter: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
  },
  typeUpper: {
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  blurb: {
    lineHeight: 20,
    marginTop: 4,
  },
  doneCapsule: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  detailIcon: {
    marginTop: 2,
  },
  detailText: {
    flex: 1,
    lineHeight: 21,
  },
  actions: {
    width: '100%',
  },
});

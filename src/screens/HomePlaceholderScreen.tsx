import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BarChart3, CheckCircle2, ChevronRight, ClipboardList, Flame, Sparkles, Sun } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import type { HabitType, PlanItemType, TodayPlanItem, WorkoutLogEntry } from '../api/dailyLoopApi';
import { TodayPlanItemCard } from '../components/daily';
import { PressableScale } from '../components/interaction';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../components/layout';
import { AppText, Button, Heading, IconBubble } from '../components/ui';
import { copy } from '../config/copy';
import { formatShortDisplayDate } from '../lib/formatDisplayDate';
import { useTodayDashboard } from '../hooks/useTodayDashboard';
import { clearOnboardingLocalState } from '../storage/onboardingStorage';
import { resetWelcomeCompletion } from '../storage/welcomeStorage';
import type { MainStackParamList } from '../navigation/types';
import { ThemeShowcaseScreen } from './ThemeShowcaseScreen';
import { useTheme } from '../theme';

type HomePlaceholderScreenProps = {
  onResetWelcome?: () => void;
};

function planTypeLabel(type: PlanItemType): string {
  switch (type) {
    case 'Workout':
      return copy.home.planTypeWorkout;
    case 'Habit':
      return copy.home.planTypeHabit;
    case 'Focus':
      return copy.home.planTypeFocus;
    default:
      return String(type);
  }
}

function isItemComplete(
  type: PlanItemType,
  c: { workout_done: boolean; habit_done: boolean; focus_done: boolean },
): boolean {
  switch (type) {
    case 'Workout':
      return c.workout_done;
    case 'Habit':
      return c.habit_done;
    case 'Focus':
      return c.focus_done;
    default:
      return false;
  }
}

function exerciseFirstNames(payload: Record<string, unknown>, maxNames = 2): { shown: string; extra: number } {
  const raw = payload.exercises;
  if (!Array.isArray(raw)) {
    return { shown: '', extra: 0 };
  }
  const names: string[] = [];
  for (const e of raw) {
    if (!e || typeof e !== 'object') {
      continue;
    }
    const n = (e as { name?: string }).name?.trim();
    if (n) {
      names.push(n);
    }
  }
  const shown = names.slice(0, maxNames).join(' · ');
  const extra = Math.max(0, names.length - maxNames);
  return { shown, extra };
}

function planItemSubtitle(item: TodayPlanItem): string | null {
  if (item.type === 'Workout') {
    const duration =
      typeof item.payload.duration_minutes === 'number'
        ? `${item.payload.duration_minutes} minutes`
        : null;
    const { shown, extra } = exerciseFirstNames(item.payload);
    const parts: string[] = [];
    if (duration) {
      parts.push(duration);
    }
    if (shown) {
      parts.push(shown + (extra > 0 ? ` · ${copy.home.planMoreExercises(extra)}` : ''));
    }
    return parts.length > 0 ? parts.join(' · ') : null;
  }
  if (item.type === 'Habit') {
    const target = typeof item.payload.target === 'string' ? item.payload.target.trim() : '';
    return target || null;
  }
  if (item.type === 'Focus') {
    if (typeof item.payload.minutes === 'number') {
      return `${item.payload.minutes} minute focus block`;
    }
    return null;
  }
  return null;
}

function planPayloadToWorkoutEntries(payload: Record<string, unknown>): WorkoutLogEntry[] | undefined {
  const raw = payload.exercises;
  if (!Array.isArray(raw)) {
    return undefined;
  }
  const out: WorkoutLogEntry[] = [];
  for (const e of raw) {
    if (!e || typeof e !== 'object') {
      continue;
    }
    const o = e as { name?: string; sets?: number; reps?: string };
    if (!o.name) {
      continue;
    }
    const sets = typeof o.sets === 'number' ? Math.min(50, Math.max(1, o.sets)) : 3;
    out.push({
      exercise: o.name,
      sets,
      reps: typeof o.reps === 'string' ? o.reps : '',
      weight: '',
    });
  }
  return out.length > 0 ? out : undefined;
}

function guessHabitTypeFromTitle(title: string): HabitType | undefined {
  const t = title.toLowerCase();
  if (t.includes('water')) {
    return 'Water';
  }
  if (t.includes('step')) {
    return 'Steps';
  }
  if (t.includes('protein')) {
    return 'Protein';
  }
  if (t.includes('posture')) {
    return 'Posture';
  }
  return undefined;
}

type HomeNav = NativeStackNavigationProp<MainStackParamList>;

export function HomePlaceholderScreen({ onResetWelcome }: HomePlaceholderScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNav>();
  const { user, token, signOut } = useAuth();
  const [showThemeDev, setShowThemeDev] = useState(false);
  const {
    today,
    summary,
    loading,
    refreshing,
    error,
    completing,
    reload,
    completeItem,
  } = useTodayDashboard(token);

  const handleReplayWelcome = useCallback(async () => {
    await resetWelcomeCompletion();
    await clearOnboardingLocalState();
    onResetWelcome?.();
  }, [onResetWelcome]);

  const handleLogout = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const streakDays = summary?.current_streak_days ?? today?.streaks.current_streak_days ?? 0;
  const consistency =
    summary?.week.consistency_score ?? today?.scores.weekly_consistency_score ?? 0;

  if (showThemeDev && __DEV__) {
    return (
      <View style={styles.flex}>
        <SafeAreaView
          style={[styles.devBar, { backgroundColor: theme.colors.surface }]}
          edges={['top']}>
          <Button variant="ghost" size="sm" onPress={() => setShowThemeDev(false)}>
            {copy.home.closeThemeTools}
          </Button>
        </SafeAreaView>
        <ThemeShowcaseScreen />
      </View>
    );
  }

  const hasCheckin = Boolean(today?.checkin);

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop variant="home" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        {...(Platform.OS === 'ios'
          ? { contentInsetAdjustmentBehavior: 'automatic' as const }
          : {})}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void reload()} tintColor={theme.colors.primary} />
        }
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: theme.spacing.md,
            paddingBottom: Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.xxxl,
          },
        ]}>
        <ScreenContent style={{ gap: theme.spacing.xl }}>
          {user ? (
            <Animated.View entering={FadeInDown.duration(400)}>
              <SurfaceCard
                variant="elevated"
                style={[
                  styles.heroCard,
                  {
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: theme.isDark ? theme.colors.borderStrong : 'rgba(44, 111, 95, 0.12)',
                  },
                ]}>
                <View style={styles.heroRow}>
                  <IconBubble icon={Sun} size="lg" tone="primary" />
                  <View style={styles.heroTextCol}>
                    <View style={styles.heroEyebrowRow}>
                      <Sparkles size={14} color={theme.colors.accent} strokeWidth={2.2} />
                      <AppText variant="overline" color="muted" style={styles.heroEyebrowText}>
                        {copy.home.heroEyebrow}
                      </AppText>
                    </View>
                    <Heading level="h2" style={{ color: theme.colors.textPrimary, letterSpacing: -0.5 }}>
                      {copy.home.heroGreeting(user.name)}
                    </Heading>
                    <AppText variant="bodySmall" color="secondary" style={{ lineHeight: 21, marginTop: 4 }}>
                      {copy.home.heroSub}
                    </AppText>
                  </View>
                </View>
              </SurfaceCard>
            </Animated.View>
          ) : null}

          {token ? (
            <>
              {loading && !today ? (
                <SurfaceCard variant="inset" style={{ paddingVertical: theme.spacing.xl, alignItems: 'center' }}>
                  <ActivityIndicator size="large" color={theme.colors.primary} />
                </SurfaceCard>
              ) : null}

              {error && !today ? (
                <SurfaceCard variant="inset" style={{ gap: theme.spacing.md }}>
                  <AppText variant="body" color="danger">
                    {copy.home.loadTodayError}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {error}
                  </AppText>
                  <Button variant="outline" onPress={() => void reload()}>
                    {copy.home.retry}
                  </Button>
                </SurfaceCard>
              ) : null}

              {today ? (
                <>
                  {error ? (
                    <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
                      <AppText variant="caption" color="danger">
                        {error}
                      </AppText>
                      <Button variant="ghost" size="sm" onPress={() => void reload()}>
                        {copy.home.retry}
                      </Button>
                    </SurfaceCard>
                  ) : null}

                  <Animated.View entering={FadeInDown.duration(400).delay(60)}>
                    <PressableScale
                      accessibilityRole="button"
                      accessibilityLabel={
                        hasCheckin
                          ? `${copy.home.checkinCardDoneTitle}. ${copy.home.checkinCardDoneSubtitle}`
                          : `${copy.home.openCheckin}. ${copy.home.checkinCtaSubtitle}`
                      }
                      accessibilityHint={
                        hasCheckin ? copy.home.checkinCardDoneSubtitle : copy.home.checkinCtaSubtitle
                      }
                      pressedScale={0.98}
                      onPress={() => navigation.navigate('DailyCheckin', { date: today.date })}
                      style={styles.checkinCardOuter}>
                      <View
                        style={[
                          styles.checkinPrimaryCard,
                          {
                            backgroundColor: hasCheckin ? theme.colors.surfaceElevated : theme.colors.primary,
                            borderRadius: theme.radii.xl,
                            borderWidth: hasCheckin ? StyleSheet.hairlineWidth * 2 : 0,
                            borderColor: hasCheckin ? theme.colors.primary : 'transparent',
                          },
                        ]}>
                        {!hasCheckin ? (
                          <View
                            style={[
                              styles.checkinSheen,
                              { backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: theme.radii.xl },
                            ]}
                            pointerEvents="none"
                          />
                        ) : null}
                        <View style={styles.checkinCardRow}>
                          <View
                            style={[
                              styles.checkinIconWrap,
                              {
                                backgroundColor: hasCheckin
                                  ? theme.colors.primaryMuted
                                  : 'rgba(255,255,255,0.22)',
                              },
                            ]}>
                            {hasCheckin ? (
                              <CheckCircle2
                                size={26}
                                color={theme.colors.primary}
                                strokeWidth={2.2}
                              />
                            ) : (
                              <ClipboardList
                                size={26}
                                color={theme.colors.onPrimary}
                                strokeWidth={2.2}
                              />
                            )}
                          </View>
                          <View style={styles.checkinTextCol}>
                            <AppText
                              variant="label"
                              style={{
                                color: hasCheckin ? theme.colors.textPrimary : theme.colors.onPrimary,
                                fontWeight: '700',
                              }}>
                              {hasCheckin ? copy.home.checkinCardDoneTitle : copy.home.openCheckin}
                            </AppText>
                            <AppText
                              variant="caption"
                              style={{
                                color: hasCheckin ? theme.colors.textMuted : 'rgba(250,255,253,0.88)',
                                marginTop: 4,
                                lineHeight: 18,
                              }}>
                              {hasCheckin ? copy.home.checkinCardDoneSubtitle : copy.home.checkinCtaSubtitle}
                            </AppText>
                          </View>
                          <ChevronRight
                            size={22}
                            color={
                              hasCheckin ? theme.colors.textMuted : 'rgba(250,255,253,0.85)'
                            }
                            strokeWidth={2}
                          />
                        </View>
                      </View>
                    </PressableScale>
                  </Animated.View>

                  <View style={[styles.statRow, { gap: theme.spacing.md }]}>
                    <Animated.View entering={FadeInDown.duration(360).delay(100)} style={{ flex: 1, minWidth: 0 }}>
                      <SurfaceCard
                        variant="elevated"
                        style={[
                          styles.statBubble,
                          {
                            gap: theme.spacing.xs,
                            borderLeftWidth: 4,
                            borderLeftColor: theme.colors.primary,
                          },
                        ]}>
                        <IconBubble icon={BarChart3} size="sm" tone="primary" />
                        <AppText variant="caption" color="muted">
                          {copy.home.statConsistencyCaption}
                        </AppText>
                        <AppText variant="h2" style={{ color: theme.colors.primary }}>
                          {copy.home.consistencyValue(consistency)}
                        </AppText>
                        <AppText variant="caption" color="secondary" numberOfLines={2}>
                          {copy.home.weekLabel}
                        </AppText>
                      </SurfaceCard>
                    </Animated.View>
                    <Animated.View entering={FadeInDown.duration(360).delay(160)} style={{ flex: 1, minWidth: 0 }}>
                      <SurfaceCard
                        variant="elevated"
                        style={[
                          styles.statBubble,
                          {
                            gap: theme.spacing.xs,
                            borderLeftWidth: 4,
                            borderLeftColor: theme.colors.accent,
                          },
                        ]}>
                        <IconBubble icon={Flame} size="sm" tone="warm" />
                        <AppText variant="caption" color="muted">
                          {copy.home.statStreakCaption}
                        </AppText>
                        <AppText variant="h2" style={{ color: theme.colors.accent }}>
                          {streakDays}
                        </AppText>
                        <AppText variant="caption" color="secondary">
                          {copy.home.streakDaysLabel(streakDays)} on your streak
                        </AppText>
                      </SurfaceCard>
                    </Animated.View>
                  </View>

                  {summary ? (
                    <Animated.View entering={FadeIn.duration(420).delay(120)}>
                      <SurfaceCard
                        variant="inset"
                        style={{
                          gap: theme.spacing.sm,
                          borderWidth: StyleSheet.hairlineWidth,
                          borderColor: theme.colors.borderStrong,
                          backgroundColor: theme.colors.surfaceSoft,
                        }}>
                        <AppText variant="overline" color="secondary" style={{ letterSpacing: 0.8 }}>
                          {copy.home.weekLabel}
                        </AppText>
                        <AppText variant="bodySmall" color="secondary">
                          {copy.home.weekRange(summary.week.start_date, summary.week.end_date)}
                        </AppText>
                        <AppText variant="caption" color="muted" style={{ lineHeight: 18 }}>
                          {copy.home.weekBreakdown(
                            summary.week.workouts_completed,
                            summary.week.habit_days_completed,
                            summary.week.focus_sessions_completed,
                          )}
                        </AppText>
                      </SurfaceCard>
                    </Animated.View>
                  ) : (
                    <Animated.View entering={FadeIn.duration(420).delay(120)}>
                      <SurfaceCard
                        variant="inset"
                        style={{
                          gap: theme.spacing.xs,
                          backgroundColor: theme.colors.surfaceSoft,
                          borderWidth: StyleSheet.hairlineWidth,
                          borderColor: theme.colors.border,
                        }}>
                        <AppText variant="caption" color="muted">
                          {copy.home.weekHint}
                        </AppText>
                      </SurfaceCard>
                    </Animated.View>
                  )}

                  <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.sm }}>
                    <Animated.View entering={FadeInDown.duration(340).delay(140)} style={styles.planHeaderBlock}>
                      <View style={styles.planAccentRule}>
                        <View
                          style={[styles.planAccentBar, { backgroundColor: theme.colors.accent }]}
                        />
                        <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                          <AppText variant="overline" color="accent" style={{ letterSpacing: 1 }}>
                            {copy.home.planSectionEyebrow}
                          </AppText>
                          <Heading level="h3" style={{ color: theme.colors.textPrimary }}>
                            {copy.home.planHeading}
                          </Heading>
                          <AppText variant="caption" color="muted">
                            {formatShortDisplayDate(today.date)}
                          </AppText>
                          <AppText variant="bodySmall" color="secondary" style={{ lineHeight: 20, marginTop: 2 }}>
                            {copy.home.planIntro}
                          </AppText>
                        </View>
                      </View>
                    </Animated.View>
                    {!today.checkin ? (
                      <Animated.View entering={FadeIn.duration(380).delay(180)}>
                        <SurfaceCard
                          variant="flat"
                          style={{
                            paddingVertical: theme.spacing.md,
                            paddingHorizontal: theme.spacing.md,
                            borderWidth: StyleSheet.hairlineWidth * 2,
                            borderColor: theme.colors.warningMuted,
                            backgroundColor: theme.colors.warningMuted,
                          }}>
                          <AppText variant="bodySmall" color="secondary" style={{ lineHeight: 21 }}>
                            {copy.home.noCheckinHint}
                          </AppText>
                        </SurfaceCard>
                      </Animated.View>
                    ) : null}
                  </View>

                  <View style={{ gap: theme.spacing.lg, marginTop: theme.spacing.sm }}>
                    {today.plan.items.map((item, idx) => {
                      const done = isItemComplete(item.type, today.completion);
                      const busy = completing === item.type;
                      const stepTotal = today.plan.items.length;

                      const handleLog = () => {
                        if (item.type === 'Workout') {
                          navigation.navigate('WorkoutLog', {
                            date: today.date,
                            initialEntries: planPayloadToWorkoutEntries(item.payload),
                            suggestedDuration:
                              typeof item.payload.duration_minutes === 'number'
                                ? item.payload.duration_minutes
                                : undefined,
                          });
                        } else if (item.type === 'Habit') {
                          navigation.navigate('HabitLog', {
                            date: today.date,
                            habitType: guessHabitTypeFromTitle(item.title),
                          });
                        } else {
                          navigation.navigate('FocusLog', {
                            date: today.date,
                            suggestedMinutes:
                              typeof item.payload.minutes === 'number' ? item.payload.minutes : undefined,
                          });
                        }
                      };

                      return (
                        <TodayPlanItemCard
                          key={`${item.type}-${idx}`}
                          itemType={item.type}
                          index={idx}
                          title={item.title}
                          subtitle={planItemSubtitle(item)}
                          stepLabel={copy.home.planStepOf(idx + 1, stepTotal)}
                          typeLabel={planTypeLabel(item.type)}
                          done={done}
                          busy={busy}
                          markCompleteLabel={copy.home.markComplete}
                          finishedLabel={copy.home.planFinishedForToday}
                          logLabel={copy.home.planAddDetails}
                          onMarkDone={() => void completeItem(item.type)}
                          onLog={handleLog}
                        />
                      );
                    })}
                  </View>
                </>
              ) : null}
            </>
          ) : (
            <SurfaceCard variant="inset" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {copy.home.weekLabel}
              </AppText>
              <AppText variant="h2" style={{ color: theme.colors.primary }}>
                {copy.home.weekRatio}
              </AppText>
              <AppText variant="caption" color="muted">
                {copy.home.weekHint}
              </AppText>
            </SurfaceCard>
          )}

          <View style={{ gap: theme.spacing.md }}>
            <Button variant="outline" fullWidth onPress={handleLogout}>
              {copy.home.logOut}
            </Button>
            <AppText variant="caption" color="muted" style={{ textAlign: 'center' }}>
              {copy.home.logOutHint}
            </AppText>
            {__DEV__ ? (
              <View style={{ gap: theme.spacing.sm }}>
                <Button variant="secondary" fullWidth onPress={() => setShowThemeDev(true)}>
                  {copy.home.themeTools}
                </Button>
                <Button variant="outline" fullWidth onPress={handleReplayWelcome}>
                  {copy.home.replayWelcome}
                </Button>
              </View>
            ) : null}
          </View>
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
  },
  devBar: {
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  heroCard: {
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  heroEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  heroEyebrowText: {
    letterSpacing: 0.6,
  },
  heroTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  statBubble: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  checkinCardOuter: {
    borderRadius: 24,
  },
  checkinPrimaryCard: {
    overflow: 'hidden',
  },
  checkinSheen: {
    ...StyleSheet.absoluteFillObject,
  },
  checkinCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  checkinIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkinTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  planHeaderBlock: {
    marginTop: 4,
  },
  planAccentRule: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  planAccentBar: {
    width: 4,
    marginTop: 4,
    minHeight: 52,
    borderRadius: 2,
  },
});

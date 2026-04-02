import { useHeaderHeight } from '@react-navigation/elements';
import type { LucideIcon } from 'lucide-react-native';
import { Brain, CloudSun, HeartPulse, Moon, PenLine, Smile, Timer, Zap } from 'lucide-react-native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../auth/AuthContext';
import { getToday, postDailyCheckin, type PostDailyCheckinBody } from '../../api/dailyLoopApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { PressableScale } from '../../components/interaction';
import { ScreenContent, ScreenHeroCard, SurfaceCard } from '../../components/layout';
import { AppText, Button, IconBubble, TextArea, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatLongDisplayDate } from '../../lib/formatDisplayDate';
import { localYmd } from '../../lib/localDate';
import type { TodayStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<TodayStackParamList, 'DailyCheckin'>;
type Route = RouteProp<TodayStackParamList, 'DailyCheckin'>;

function RatingRow({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  value: number | null;
  onChange: (n: number | null) => void;
}) {
  const theme = useTheme();
  return (
    <SurfaceCard variant="flat" style={{ gap: theme.spacing.md }}>
      <View style={[styles.ratingHeader, { gap: theme.spacing.md }]}>
        <IconBubble icon={icon} size="sm" tone="muted" />
        <AppText variant="label" color="secondary" style={styles.ratingLabel}>
          {label}
        </AppText>
      </View>
      <View style={[styles.ratingRow, { gap: theme.spacing.sm }]}>
        {[1, 2, 3, 4, 5].map(n => {
          const selected = value === n;
          return (
            <PressableScale
              key={n}
              accessibilityRole="button"
              accessibilityLabel={`${label} ${n}`}
              pressedScale={0.94}
              onPress={() => onChange(selected ? null : n)}
              style={{ flex: 1, minWidth: 44 }}>
              <View
                style={[
                  styles.ratingChip,
                  {
                    borderColor: selected ? theme.colors.primary : theme.colors.borderStrong,
                    backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surfaceElevated,
                    borderRadius: theme.radii.full,
                  },
                ]}>
                <AppText
                  variant="bodySmall"
                  style={{
                    fontWeight: '700',
                    color: selected ? theme.colors.primary : theme.colors.textSecondary,
                  }}>
                  {n}
                </AppText>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </SurfaceCard>
  );
}

export function DailyCheckinScreen({ navigation, route }: { navigation: Nav; route: Route }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { token } = useAuth();
  const date = route.params?.date ?? localYmd();

  const [sleep, setSleep] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [stress, setStress] = useState<number | null>(null);
  const [soreness, setSoreness] = useState<number | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [timeAvail, setTimeAvail] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!token) {
      setHydrating(false);
      return;
    }
    let cancelled = false;
    void getToday(token)
      .then(t => {
        if (cancelled || t.date !== date || !t.checkin) return;
        const c = t.checkin;
        setSleep(c.sleep_quality ?? null);
        setEnergy(c.energy ?? null);
        setStress(c.stress ?? null);
        setSoreness(c.soreness ?? null);
        setMood(c.mood ?? null);
        if (c.time_available_minutes != null) setTimeAvail(String(c.time_available_minutes));
        if (c.notes) setNotes(c.notes);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setHydrating(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, date]);

  const submit = useCallback(async () => {
    if (!token) return;
    setError(null);
    setFieldErrors({});
    const trimmedNotes = notes.trim();
    if (trimmedNotes.length > 2000) {
      setFieldErrors({ notes: copy.dailyLoop.validationNotesLength });
      return;
    }
    let timeNum: number | undefined;
    if (timeAvail.trim() !== '') {
      timeNum = parseInt(timeAvail, 10);
      if (Number.isNaN(timeNum) || timeNum < 5 || timeNum > 300) {
        setFieldErrors({ time_available_minutes: copy.dailyLoop.validationTimeAvailable });
        return;
      }
    }
    const body: PostDailyCheckinBody = { date };
    if (sleep != null) body.sleep_quality = sleep;
    if (energy != null) body.energy = energy;
    if (stress != null) body.stress = stress;
    if (soreness != null) body.soreness = soreness;
    if (mood != null) body.mood = mood;
    if (timeNum != null) body.time_available_minutes = timeNum;
    if (trimmedNotes) body.notes = trimmedNotes;

    setLoading(true);
    try {
      await postDailyCheckin(token, body);
      navigation.goBack();
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setFieldErrors(getFieldErrors(e.details));
      } else {
        setError(copy.dailyLoop.submitError);
      }
    } finally {
      setLoading(false);
    }
  }, [token, date, sleep, energy, stress, soreness, mood, timeAvail, notes, navigation]);

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <ScreenContent grow style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
            <Animated.View entering={FadeInDown.duration(380)}>
              <ScreenHeroCard
                icon={CloudSun}
                title={copy.dailyLoop.checkinHeroTitle}
                subtitle={copy.dailyLoop.checkinHeroBody}
                metaLine={formatLongDisplayDate(date)}
              />
            </Animated.View>

            {hydrating ? (
              <View style={styles.hydrateWrap}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
              </View>
            ) : (
              <>
                <Animated.View entering={FadeInDown.duration(340).delay(40)}>
                  <RatingRow icon={Moon} label={copy.dailyLoop.sleep} value={sleep} onChange={setSleep} />
                </Animated.View>
                <Animated.View entering={FadeInDown.duration(340).delay(70)}>
                  <RatingRow icon={Zap} label={copy.dailyLoop.energy} value={energy} onChange={setEnergy} />
                </Animated.View>
                <Animated.View entering={FadeInDown.duration(340).delay(100)}>
                  <RatingRow icon={Brain} label={copy.dailyLoop.stress} value={stress} onChange={setStress} />
                </Animated.View>
                <Animated.View entering={FadeInDown.duration(340).delay(130)}>
                  <RatingRow icon={HeartPulse} label={copy.dailyLoop.soreness} value={soreness} onChange={setSoreness} />
                </Animated.View>
                <Animated.View entering={FadeInDown.duration(340).delay(160)}>
                  <RatingRow icon={Smile} label={copy.dailyLoop.mood} value={mood} onChange={setMood} />
                </Animated.View>

                <Animated.View entering={FadeInDown.duration(360).delay(200)}>
                <SurfaceCard variant="flat" style={{ paddingVertical: theme.spacing.lg }}>
                  <View style={[styles.fieldWithIcon, { gap: theme.spacing.md }]}>
                    <IconBubble
                      icon={Timer}
                      size="sm"
                      tone="muted"
                      style={{ marginTop: theme.spacing.lg }}
                    />
                    <View style={styles.fieldIconBody}>
                      <TextField
                        label={copy.dailyLoop.timeAvailable}
                        hint={copy.dailyLoop.timeAvailableHint}
                        value={timeAvail}
                        onChangeText={setTimeAvail}
                        keyboardType="number-pad"
                        error={fieldErrors.time_available_minutes}
                      />
                    </View>
                  </View>
                </SurfaceCard>
                </Animated.View>

                <Animated.View entering={FadeInDown.duration(360).delay(230)}>
                <SurfaceCard variant="flat" style={{ paddingVertical: theme.spacing.lg }}>
                  <View style={[styles.fieldWithIcon, { gap: theme.spacing.md }]}>
                    <IconBubble
                      icon={PenLine}
                      size="sm"
                      tone="muted"
                      style={{ marginTop: theme.spacing.lg }}
                    />
                    <View style={styles.fieldIconBody}>
                      <TextArea
                        label={copy.dailyLoop.notes}
                        hint={copy.dailyLoop.notesHint}
                        value={notes}
                        onChangeText={setNotes}
                        maxLength={2000}
                        error={fieldErrors.notes}
                      />
                    </View>
                  </View>
                </SurfaceCard>
                </Animated.View>

                <Animated.View entering={FadeInDown.duration(340).delay(260)}>
                <SurfaceCard variant="inset" style={{ gap: theme.spacing.xs }}>
                  <AppText variant="caption" color="muted">
                    {copy.dailyLoop.checkinFootnote}
                  </AppText>
                </SurfaceCard>
                </Animated.View>

                {error ? (
                  <AppText variant="bodySmall" color="danger">
                    {error}
                  </AppText>
                ) : null}
              </>
            )}
          </ScreenContent>
        </ScrollView>

        {!hydrating ? (
          <Animated.View
            entering={FadeInDown.duration(400).delay(120)}
            style={[
              styles.footer,
              {
                borderTopColor: theme.colors.borderStrong,
                backgroundColor: theme.colors.surface,
                paddingBottom: Math.max(insets.bottom, theme.spacing.md) + theme.spacing.sm,
              },
            ]}>
            <ScreenContent style={{ paddingTop: theme.spacing.md }}>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
                disabled={!token || loading}
                onPress={() => void submit()}>
                {copy.dailyLoop.checkinSave}
              </Button>
            </ScreenContent>
          </Animated.View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  hydrateWrap: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    paddingTop: 0,
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingLabel: {
    flex: 1,
    minWidth: 0,
  },
  fieldWithIcon: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  fieldIconBody: {
    flex: 1,
    minWidth: 0,
  },
  ratingRow: { flexDirection: 'row', alignSelf: 'stretch' },
  ratingChip: {
    minHeight: 44,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

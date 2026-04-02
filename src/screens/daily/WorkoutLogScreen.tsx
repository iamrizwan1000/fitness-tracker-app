import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../auth/AuthContext';
import { postWorkoutLog, type WorkoutLogEntry } from '../../api/dailyLoopApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { ChevronDown, ChevronUp, Dumbbell, Minus, Plus, Trash2 } from 'lucide-react-native';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, ScreenHeroCard, SurfaceCard } from '../../components/layout';
import { AppText, Button, FormField, QuickPickChip, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatLongDisplayDate } from '../../lib/formatDisplayDate';
import type { TodayStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<TodayStackParamList, 'WorkoutLog'>;
type Route = RouteProp<TodayStackParamList, 'WorkoutLog'>;

const DURATION_PRESETS = [30, 45, 60, 90] as const;
const REPS_PRESETS = [8, 10, 12, 15, 20] as const;

function emptyEntry(): WorkoutLogEntry {
  return { exercise: '', sets: 3, reps: '', weight: '' };
}

export function WorkoutLogScreen({ navigation, route }: { navigation: Nav; route: Route }) {
  const theme = useTheme();
  const { token } = useAuth();
  const { date, initialEntries, suggestedDuration } = route.params;

  const initialEntryLen =
    initialEntries != null && initialEntries.length > 0 ? initialEntries.length : 1;

  const [duration, setDuration] = useState(
    suggestedDuration != null && suggestedDuration > 0 ? String(suggestedDuration) : '',
  );
  const [entries, setEntries] = useState<WorkoutLogEntry[]>(() =>
    initialEntries && initialEntries.length > 0 ? initialEntries.map(e => ({ ...e })) : [emptyEntry()],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [expandedExerciseIndex, setExpandedExerciseIndex] = useState<number | null>(() =>
    initialEntryLen > 1 ? initialEntryLen - 1 : null,
  );
  const prevEntryCount = useRef(initialEntryLen);

  useEffect(() => {
    const n = entries.length;
    const p = prevEntryCount.current;
    if (n > p) {
      setExpandedExerciseIndex(n - 1);
    } else if (n < p) {
      setExpandedExerciseIndex(prev => {
        if (prev === null) return null;
        return Math.min(prev, Math.max(0, n - 1));
      });
    }
    prevEntryCount.current = n;
  }, [entries.length]);

  const updateEntry = useCallback((index: number, patch: Partial<WorkoutLogEntry>) => {
    setEntries(prev => prev.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  }, []);

  const addRow = useCallback(() => {
    setEntries(prev => [...prev, emptyEntry()]);
  }, []);

  const removeRow = useCallback((index: number) => {
    setEntries(prev => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }, []);

  const submit = useCallback(async () => {
    if (!token) return;
    setError(null);
    setFieldErrors({});
    let durationMin: number | undefined;
    if (duration.trim() !== '') {
      durationMin = parseInt(duration, 10);
      if (Number.isNaN(durationMin) || durationMin < 1 || durationMin > 600) {
        setFieldErrors({ duration: copy.dailyLoop.validationDuration });
        return;
      }
    }
    const cleaned: WorkoutLogEntry[] = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const name = e.exercise.trim();
      if (!name) continue;
      const sets = parseInt(String(e.sets), 10);
      if (Number.isNaN(sets) || sets < 1 || sets > 50) {
        setFieldErrors({ [`sets_${i}`]: copy.dailyLoop.validationSets });
        return;
      }
      cleaned.push({
        exercise: name,
        sets,
        reps: e.reps.trim() || '—',
        weight: e.weight?.trim() || undefined,
      });
    }
    if (cleaned.length === 0) {
      setError(copy.dailyLoop.validationEntries);
      return;
    }
    setLoading(true);
    try {
      await postWorkoutLog(token, {
        date,
        ...(durationMin != null ? { duration_minutes: durationMin } : {}),
        entries: cleaned,
      });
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
  }, [token, date, duration, entries, navigation]);

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          <Animated.View entering={FadeInDown.duration(380)}>
            <ScreenHeroCard
              icon={Dumbbell}
              title={copy.dailyLoop.workoutLogTitle}
              subtitle={copy.dailyLoop.workoutLogSubtitle}
              metaLine={formatLongDisplayDate(date)}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(360).delay(40)}>
            <View style={{ gap: theme.spacing.sm }}>
              <TextField
                label={copy.dailyLoop.durationMinutes}
                hint={copy.dailyLoop.durationHint}
                value={duration}
                onChangeText={setDuration}
                keyboardType="number-pad"
                error={fieldErrors.duration}
              />
              <AppText variant="caption" color="muted">
                {copy.dailyLoop.workoutDurationQuick}
              </AppText>
              <View style={[styles.chipRow, { gap: theme.spacing.sm }]}>
                {DURATION_PRESETS.map(m => (
                  <QuickPickChip
                    key={m}
                    label={`${m}′`}
                    selected={duration.trim() === String(m)}
                    accessibilityLabel={`${m} minutes`}
                    onPress={() =>
                      setDuration(prev => (prev.trim() === String(m) ? '' : String(m)))
                    }
                  />
                ))}
              </View>
            </View>
          </Animated.View>

          {entries.length > 1 ? (
            <Animated.View entering={FadeInDown.duration(320).delay(56)}>
              <AppText variant="caption" color="muted" style={{ lineHeight: 18 }}>
                {copy.dailyLoop.workoutExercisesManyHint}
              </AppText>
            </Animated.View>
          ) : null}

          {entries.map((e, i) => {
            const showCompact =
              entries.length > 1 &&
              (expandedExerciseIndex === null || expandedExerciseIndex !== i);
            return (
              <Animated.View
                key={i}
                entering={FadeInDown.duration(340).delay(72 + Math.min(i, 6) * 36)}>
                {showCompact ? (
                  <PressableScale pressedScale={0.99} onPress={() => setExpandedExerciseIndex(i)}>
                    <SurfaceCard
                      variant="elevated"
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: theme.spacing.md,
                        paddingVertical: theme.spacing.md,
                      }}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <AppText variant="caption" color="muted">
                          {`${copy.dailyLoop.exercise} ${i + 1}`}
                        </AppText>
                        <AppText variant="body" numberOfLines={1}>
                          {e.exercise.trim() || copy.dailyLoop.workoutExerciseUntitled}
                        </AppText>
                      </View>
                      <AppText variant="bodySmall" color="secondary" style={{ fontWeight: '700' }}>
                        {`${e.sets}×${e.reps.trim() || '—'}`}
                      </AppText>
                      <ChevronDown size={22} color={theme.colors.textMuted} strokeWidth={2.2} />
                    </SurfaceCard>
                  </PressableScale>
                ) : (
                  <SurfaceCard
                    variant="elevated"
                    style={{
                      gap: theme.spacing.sm,
                    }}>
                {entries.length > 1 ? (
                  <View
                    style={[
                      styles.exerciseCardHeader,
                      { marginBottom: theme.spacing.xs },
                    ]}>
                    <AppText variant="label" color="secondary">
                      {`${copy.dailyLoop.exercise} ${i + 1}`}
                    </AppText>
                    <PressableScale
                      pressedScale={0.92}
                      accessibilityRole="button"
                      accessibilityLabel={copy.dailyLoop.workoutCollapseExercise}
                      onPress={() => setExpandedExerciseIndex(null)}>
                      <View
                        style={[
                          styles.collapseHit,
                          { borderRadius: theme.radii.full, backgroundColor: theme.colors.secondaryMuted },
                        ]}>
                        <ChevronUp size={22} color={theme.colors.textSecondary} strokeWidth={2.2} />
                      </View>
                    </PressableScale>
                  </View>
                ) : (
                  <AppText variant="label" color="secondary">
                    {`${copy.dailyLoop.exercise} ${i + 1}`}
                  </AppText>
                )}
                <TextField
                  label={copy.dailyLoop.exercise}
                  value={e.exercise}
                  onChangeText={t => updateEntry(i, { exercise: t })}
                  error={fieldErrors[`exercise_${i}`]}
                />
                <FormField label={copy.dailyLoop.sets} error={fieldErrors[`sets_${i}`]}>
                  <View style={[styles.setsStepper, { gap: theme.spacing.md }]}>
                    <PressableScale
                      pressedScale={0.92}
                      accessibilityRole="button"
                      accessibilityLabel="Decrease sets"
                      onPress={() => {
                        const s =
                          typeof e.sets === 'number' ? e.sets : parseInt(String(e.sets), 10) || 1;
                        updateEntry(i, { sets: Math.max(1, s - 1) });
                      }}>
                      <View
                        style={[
                          styles.stepperHit,
                          {
                            borderRadius: theme.radii.full,
                            borderColor: theme.colors.borderStrong,
                            backgroundColor: theme.colors.surfaceElevated,
                          },
                        ]}>
                        <Minus size={20} color={theme.colors.textPrimary} strokeWidth={2.2} />
                      </View>
                    </PressableScale>
                    <View
                      style={[
                        styles.setsValue,
                        {
                          borderRadius: theme.radii.lg,
                          backgroundColor: theme.colors.primaryMuted,
                          borderColor: theme.colors.primary,
                        },
                      ]}>
                      <AppText variant="h3" style={{ fontWeight: '800', color: theme.colors.primary }}>
                        {String(e.sets)}
                      </AppText>
                    </View>
                    <PressableScale
                      pressedScale={0.92}
                      accessibilityRole="button"
                      accessibilityLabel="Increase sets"
                      onPress={() => {
                        const s =
                          typeof e.sets === 'number' ? e.sets : parseInt(String(e.sets), 10) || 0;
                        updateEntry(i, { sets: Math.min(50, Math.max(1, s) + 1) });
                      }}>
                      <View
                        style={[
                          styles.stepperHit,
                          {
                            borderRadius: theme.radii.full,
                            borderColor: theme.colors.borderStrong,
                            backgroundColor: theme.colors.surfaceElevated,
                          },
                        ]}>
                        <Plus size={20} color={theme.colors.textPrimary} strokeWidth={2.2} />
                      </View>
                    </PressableScale>
                  </View>
                </FormField>
                <View style={{ gap: theme.spacing.sm }}>
                  <AppText variant="label" color="secondary">
                    {copy.dailyLoop.reps}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.dailyLoop.workoutRepsQuick}
                  </AppText>
                  <View style={[styles.chipRow, { gap: theme.spacing.sm }]}>
                    {REPS_PRESETS.map(r => (
                      <QuickPickChip
                        key={r}
                        label={String(r)}
                        selected={e.reps.trim() === String(r)}
                        accessibilityLabel={`${r} reps`}
                        onPress={() =>
                          updateEntry(i, {
                            reps: e.reps.trim() === String(r) ? '' : String(r),
                          })
                        }
                      />
                    ))}
                  </View>
                  <TextField
                    hint={copy.dailyLoop.workoutRepsOrCustom}
                    value={e.reps}
                    onChangeText={t => updateEntry(i, { reps: t })}
                    error={fieldErrors[`reps_${i}`]}
                  />
                </View>
                <TextField
                  label={copy.dailyLoop.weight}
                  value={e.weight ?? ''}
                  onChangeText={t => updateEntry(i, { weight: t })}
                />
                {entries.length > 1 ? (
                  <PressableScale pressedScale={0.98} onPress={() => removeRow(i)}>
                    <View style={[styles.removeRow, { gap: theme.spacing.sm }]}>
                      <Trash2 size={18} color={theme.colors.danger} strokeWidth={2.2} />
                      <AppText variant="bodySmall" style={{ fontWeight: '600', color: theme.colors.danger }}>
                        {copy.dailyLoop.removeExercise}
                      </AppText>
                    </View>
                  </PressableScale>
                ) : null}
                  </SurfaceCard>
                )}
              </Animated.View>
            );
          })}

          <Animated.View entering={FadeInDown.duration(340).delay(140)}>
            <PressableScale pressedScale={0.98} onPress={addRow}>
              <View
                style={[
                  styles.addRow,
                  {
                    gap: theme.spacing.sm,
                    borderRadius: theme.radii.md,
                    borderColor: theme.colors.primary,
                    backgroundColor: theme.colors.surface,
                  },
                ]}>
                <Plus size={18} color={theme.colors.primary} strokeWidth={2.2} />
                <AppText variant="body" style={{ fontWeight: '600', color: theme.colors.primary }}>
                  {copy.dailyLoop.addExercise}
                </AppText>
              </View>
            </PressableScale>
          </Animated.View>

          {error ? (
            <Animated.View entering={FadeInDown.duration(300).delay(80)}>
              <AppText variant="bodySmall" color="danger">
                {error}
              </AppText>
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.duration(380).delay(180)}>
            <Button variant="primary" fullWidth loading={loading} onPress={() => void submit()}>
              {copy.dailyLoop.saveWorkoutLog}
            </Button>
          </Animated.View>
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  exerciseCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  collapseHit: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  setsStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperHit: {
    width: 48,
    height: 48,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setsValue: {
    minWidth: 56,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});

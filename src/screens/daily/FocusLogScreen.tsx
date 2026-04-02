import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../auth/AuthContext';
import { postFocusSession } from '../../api/dailyLoopApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { Target } from 'lucide-react-native';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, ScreenHeroCard, SurfaceCard } from '../../components/layout';
import { AppText, Button, QuickPickChip, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatLongDisplayDate } from '../../lib/formatDisplayDate';
import type { TodayStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<TodayStackParamList, 'FocusLog'>;
type Route = RouteProp<TodayStackParamList, 'FocusLog'>;

const FOCUS_MINUTE_PRESETS = [15, 25, 30, 45, 60, 90] as const;

export function FocusLogScreen({ navigation, route }: { navigation: Nav; route: Route }) {
  const theme = useTheme();
  const { token } = useAuth();
  const { date, suggestedMinutes } = route.params;

  const [minutes, setMinutes] = useState(
    suggestedMinutes != null && suggestedMinutes >= 1 && suggestedMinutes <= 480
      ? String(suggestedMinutes)
      : '25',
  );
  const [completed, setCompleted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const submit = useCallback(async () => {
    if (!token) return;
    setError(null);
    setFieldErrors({});
    const m = parseInt(minutes.trim(), 10);
    if (Number.isNaN(m) || m < 1 || m > 480) {
      setFieldErrors({ minutes: copy.dailyLoop.validationMinutes });
      return;
    }
    setLoading(true);
    try {
      await postFocusSession(token, { date, minutes: m, completed });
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
  }, [token, date, minutes, completed, navigation]);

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
              icon={Target}
              title={copy.dailyLoop.focusLogTitle}
              subtitle={copy.dailyLoop.focusLogSubtitle}
              metaLine={formatLongDisplayDate(date)}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(360).delay(40)}>
            <SurfaceCard
              variant="elevated"
              style={{
                gap: theme.spacing.md,
                borderLeftWidth: 4,
                borderLeftColor: theme.colors.accent,
              }}>
              <TextField
                label={copy.dailyLoop.focusMinutes}
                hint={copy.dailyLoop.focusMinutesHint}
                value={minutes}
                onChangeText={setMinutes}
                keyboardType="number-pad"
                error={fieldErrors.minutes}
              />
              <AppText variant="caption" color="muted">
                {copy.dailyLoop.focusMinutesQuick}
              </AppText>
              <View style={[styles.chipRow, { gap: theme.spacing.sm }]}>
                {FOCUS_MINUTE_PRESETS.map(m => (
                  <QuickPickChip
                    key={m}
                    label={`${m}′`}
                    selected={minutes.trim() === String(m)}
                    accessibilityLabel={`${m} minutes`}
                    onPress={() =>
                      setMinutes(prev => (prev.trim() === String(m) ? '' : String(m)))
                    }
                  />
                ))}
              </View>
            </SurfaceCard>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(340).delay(90)}>
            <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {copy.dailyLoop.focusCompleted}
              </AppText>
              <View style={[styles.statusRow, { gap: theme.spacing.sm }]}>
                <PressableScale
                  pressedScale={0.97}
                  onPress={() => setCompleted(true)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: completed }}
                  style={{ flex: 1 }}>
                  <View
                    style={[
                      styles.statusPill,
                      {
                        borderColor: completed ? theme.colors.primary : theme.colors.borderStrong,
                        backgroundColor: completed ? theme.colors.primaryMuted : theme.colors.surfaceElevated,
                        borderRadius: theme.radii.lg,
                      },
                    ]}>
                    <AppText
                      variant="bodySmall"
                      style={{
                        fontWeight: '700',
                        textAlign: 'center',
                        color: completed ? theme.colors.primary : theme.colors.textSecondary,
                      }}>
                      {copy.dailyLoop.focusStatusDone}
                    </AppText>
                  </View>
                </PressableScale>
                <PressableScale
                  pressedScale={0.97}
                  onPress={() => setCompleted(false)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: !completed }}
                  style={{ flex: 1 }}>
                  <View
                    style={[
                      styles.statusPill,
                      {
                        borderColor: !completed ? theme.colors.accent : theme.colors.borderStrong,
                        backgroundColor: !completed ? theme.colors.accentMuted : theme.colors.surfaceElevated,
                        borderRadius: theme.radii.lg,
                      },
                    ]}>
                    <AppText
                      variant="bodySmall"
                      style={{
                        fontWeight: '700',
                        textAlign: 'center',
                        color: !completed ? theme.colors.accent : theme.colors.textSecondary,
                      }}>
                      {copy.dailyLoop.focusStatusNotYet}
                    </AppText>
                  </View>
                </PressableScale>
              </View>
            </SurfaceCard>
          </Animated.View>

          {error ? (
            <Animated.View entering={FadeInDown.duration(300).delay(60)}>
              <AppText variant="bodySmall" color="danger">
                {error}
              </AppText>
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.duration(380).delay(140)}>
            <Button variant="primary" fullWidth loading={loading} onPress={() => void submit()}>
              {copy.dailyLoop.saveFocusLog}
            </Button>
          </Animated.View>
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  statusPill: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth * 2,
    justifyContent: 'center',
  },
});

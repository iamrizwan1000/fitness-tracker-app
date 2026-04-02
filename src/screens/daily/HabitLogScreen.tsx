import type { LucideIcon } from 'lucide-react-native';
import { Beef, Droplets, Footprints, PersonStanding, Sparkles } from 'lucide-react-native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../auth/AuthContext';
import { postHabitLog, type HabitType } from '../../api/dailyLoopApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, ScreenHeroCard, SurfaceCard } from '../../components/layout';
import { AppText, Button, QuickPickChip, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatLongDisplayDate } from '../../lib/formatDisplayDate';
import type { TodayStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<TodayStackParamList, 'HabitLog'>;
type Route = RouteProp<TodayStackParamList, 'HabitLog'>;

const HABIT_TILES: { type: HabitType; icon: LucideIcon; label: string }[] = [
  { type: 'Water', icon: Droplets, label: 'Water' },
  { type: 'Steps', icon: Footprints, label: 'Steps' },
  { type: 'Protein', icon: Beef, label: 'Protein' },
  { type: 'Posture', icon: PersonStanding, label: 'Posture' },
];

const HABIT_VALUE_PRESETS: Record<HabitType, readonly string[]> = {
  Water: ['500ml', '750ml', '1000ml', '1500ml', '2000ml', '2500ml'],
  Steps: ['5k steps', '8k steps', '10k steps', '12k steps', '15k steps'],
  Protein: ['60g', '80g', '100g', '120g', '150g'],
  Posture: ['5 min', '10 min', '15 min', '3× day', 'Hourly'],
};

function HabitTypeTile({
  icon: Icon,
  label,
  selected,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const fg = selected ? theme.colors.primary : theme.colors.textSecondary;
  return (
    <PressableScale
      pressedScale={0.96}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={styles.tilePressable}>
      <View
        style={[
          styles.tile,
          {
            gap: theme.spacing.sm,
            borderColor: selected ? theme.colors.primary : theme.colors.borderStrong,
            backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surfaceElevated,
            borderRadius: theme.radii.lg,
          },
        ]}>
        <Icon size={26} color={fg} strokeWidth={2.2} />
        <AppText
          variant="label"
          style={{
            fontWeight: '700',
            color: selected ? theme.colors.primary : theme.colors.textPrimary,
            textAlign: 'center',
          }}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.9}>
          {label}
        </AppText>
      </View>
    </PressableScale>
  );
}

const TILE_GAP = 10;
/** Viewports narrower than this stack habit tiles in one column. */
const HABIT_TILE_BREAKPOINT = 380;

export function HabitLogScreen({ navigation, route }: { navigation: Nav; route: Route }) {
  const theme = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const habitTilesSingleColumn = windowWidth < HABIT_TILE_BREAKPOINT;
  const { token } = useAuth();
  const { date, habitType: initialHabit } = route.params;

  const [habitType, setHabitType] = useState<HabitType>(initialHabit ?? 'Water');
  const [value, setValue] = useState('');
  const [completed, setCompleted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setValue('');
    setFieldErrors({});
  }, [habitType]);

  const submit = useCallback(async () => {
    if (!token) return;
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      await postHabitLog(token, {
        date,
        habit_type: habitType,
        ...(value.trim() ? { value: value.trim() } : {}),
        completed,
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
  }, [token, date, habitType, value, completed, navigation]);

  const presets = HABIT_VALUE_PRESETS[habitType];

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: theme.spacing.xxxl },
        ]}>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          <Animated.View entering={FadeInDown.duration(380)}>
            <ScreenHeroCard
              icon={Sparkles}
              title={copy.dailyLoop.habitLogTitle}
              subtitle={copy.dailyLoop.habitLogSubtitle}
              metaLine={formatLongDisplayDate(date)}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(360).delay(40)}>
            <SurfaceCard
              variant="elevated"
              style={{
                gap: theme.spacing.md,
                borderLeftWidth: 4,
                borderLeftColor: theme.colors.primary,
              }}>
              <AppText variant="label" color="secondary">
                {copy.dailyLoop.habitTypePick}
              </AppText>
              <View style={styles.tileGrid}>
                {HABIT_TILES.map(({ type, icon, label }) => (
                  <View
                    key={type}
                    style={[
                      styles.tileCell,
                      habitTilesSingleColumn && styles.tileCellFull,
                      { paddingHorizontal: TILE_GAP / 2, marginBottom: TILE_GAP },
                    ]}>
                    <HabitTypeTile
                      icon={icon}
                      label={label}
                      selected={habitType === type}
                      onPress={() => setHabitType(type)}
                    />
                  </View>
                ))}
              </View>
            </SurfaceCard>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(340).delay(70)}>
            <SurfaceCard
              variant="elevated"
              style={{
                gap: theme.spacing.md,
                borderLeftWidth: 4,
                borderLeftColor: theme.colors.accent,
              }}>
              <AppText variant="caption" color="muted">
                {copy.dailyLoop.habitValueQuick}
              </AppText>
              <View style={[styles.chipRow, { gap: theme.spacing.sm }]}>
                {presets.map(p => (
                  <QuickPickChip
                    key={p}
                    label={p}
                    selected={value.trim() === p}
                    minWidth={0}
                    containerStyle={styles.habitValueChip}
                    accessibilityLabel={p}
                    onPress={() =>
                      setValue(prev => (prev.trim() === p ? '' : p))
                    }
                  />
                ))}
              </View>
              <TextField
                label={copy.dailyLoop.habitValue}
                hint={copy.dailyLoop.habitValueOrCustom}
                placeholder={copy.dailyLoop.habitValuePlaceholder}
                value={value}
                onChangeText={setValue}
                error={fieldErrors.value}
              />
            </SurfaceCard>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(340).delay(110)}>
            <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {copy.dailyLoop.habitCompleted}
              </AppText>
              <View style={[styles.statusRow, { gap: theme.spacing.sm }]}>
                <PressableScale
                  pressedScale={0.97}
                  onPress={() => setCompleted(true)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: completed }}
                  style={styles.statusPressable}>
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
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      minimumFontScale={0.88}
                      style={{
                        fontWeight: '700',
                        textAlign: 'center',
                        color: completed ? theme.colors.primary : theme.colors.textSecondary,
                      }}>
                      {copy.dailyLoop.habitStatusDone}
                    </AppText>
                  </View>
                </PressableScale>
                <PressableScale
                  pressedScale={0.97}
                  onPress={() => setCompleted(false)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: !completed }}
                  style={styles.statusPressable}>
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
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      minimumFontScale={0.88}
                      style={{
                        fontWeight: '700',
                        textAlign: 'center',
                        color: !completed ? theme.colors.accent : theme.colors.textSecondary,
                      }}>
                      {copy.dailyLoop.habitStatusNotYet}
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

          <Animated.View entering={FadeInDown.duration(380).delay(150)}>
            <Button variant="primary" fullWidth loading={loading} onPress={() => void submit()}>
              {copy.dailyLoop.saveHabitLog}
            </Button>
          </Animated.View>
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
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -TILE_GAP / 2,
  },
  tileCell: {
    width: '50%',
  },
  tileCellFull: {
    width: '100%',
  },
  tilePressable: {
    width: '100%',
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderWidth: StyleSheet.hairlineWidth * 2,
    minHeight: 88,
    width: '100%',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  habitValueChip: {
    paddingHorizontal: 10,
    maxWidth: '100%',
    minWidth: 48,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  statusPressable: {
    flex: 1,
    minWidth: 0,
  },
  statusPill: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: StyleSheet.hairlineWidth * 2,
    justifyContent: 'center',
    minHeight: 48,
  },
});

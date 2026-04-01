import LottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContent } from '../../components/layout';
import { easeFade, easeStandard, motionDuration } from '../../lib/motion';
import { AppText, Button, Heading } from '../../components/ui';
import { copy } from '../../config/copy';
import { getDeviceTimezone } from '../../lib/deviceTimezone';
import { useTheme } from '../../theme';
import type {
  OnboardingEquipment,
  OnboardingExperienceLevel,
  OnboardingGoal,
  OnboardingProfile,
} from '../../storage/onboardingStorage';
import { saveOnboardingProfile } from '../../storage/onboardingStorage';

type StepId = 'goalTime' | 'experience' | 'plan' | 'done';

export type SetupWizardScreenProps = {
  initialProfile?: OnboardingProfile;
  onComplete: (profile: OnboardingProfile) => void;
  onSkip: () => void;
};

const STEPS: StepId[] = ['goalTime', 'experience', 'plan', 'done'];
const LOTTIE = [
  require('../../assets/lottie/welcome-1.json'),
  require('../../assets/lottie/welcome-2.json'),
  require('../../assets/lottie/welcome-3.json'),
] as const;

type RecapFieldId = keyof typeof copy.onboarding.recapLabels;

function slideDistanceForWidth(w: number) {
  return Math.round(Math.min(28, Math.max(18, w * 0.045)));
}

const RECAP_TO_STEP: Record<Exclude<RecapFieldId, 'timezone'>, number> = {
  goal: 0,
  experience_level: 1,
  minutes_per_day: 0,
  days_per_week: 2,
  units: 2,
  equipment: 2,
};

function AmbientBackground() {
  const theme = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={[
          styles.ambientBlob,
          {
            top: -120,
            right: -80,
            backgroundColor: theme.colors.primary,
            opacity: theme.isDark ? 0.12 : 0.18,
          },
        ]}
      />
      <View
        style={[
          styles.ambientBlob,
          {
            bottom: -100,
            left: -100,
            backgroundColor: theme.colors.accent,
            opacity: theme.isDark ? 0.08 : 0.12,
          },
        ]}
      />
      <View
        style={[
          styles.ambientBlob,
          {
            top: '38%',
            left: -60,
            width: 200,
            height: 200,
            backgroundColor: theme.colors.primaryMuted,
            opacity: theme.isDark ? 0.15 : 0.35,
          },
        ]}
      />
    </View>
  );
}

function StepIndicator({
  currentIndex,
  total,
}: {
  currentIndex: number;
  total: number;
}) {
  const theme = useTheme();
  return (
    <View style={styles.stepDots}>
      {Array.from({ length: total }, (_, i) => {
        const done = i <= currentIndex;
        const active = i === currentIndex;
        return (
          <View key={String(i)} style={styles.stepDotWrap}>
            <View
              style={[
                styles.stepDot,
                {
                  backgroundColor: done ? theme.colors.primary : theme.colors.borderStrong,
                  transform: [{ scale: active ? 1.08 : 1 }],
                  opacity: done ? 1 : 0.45,
                },
              ]}
            />
            {i < total - 1 ? (
              <View
                style={[
                  styles.stepConnector,
                  {
                    backgroundColor:
                      i < currentIndex ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/** One bordered list block — rows use hairline dividers inside (no per-row cards). */
function SelectListShell({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.selectListShell,
        {
          borderColor: theme.colors.border,
          backgroundColor: theme.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.88)',
        },
      ]}>
      {children}
    </View>
  );
}

function SelectRow({
  label,
  selected,
  onPress,
  isLast,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  isLast?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.selectRow,
        {
          borderBottomColor: theme.colors.border,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
          backgroundColor: selected
            ? theme.isDark
              ? 'rgba(47, 122, 104, 0.14)'
              : theme.colors.primaryMuted
            : pressed
              ? theme.isDark
                ? 'rgba(255,255,255,0.05)'
                : 'rgba(0,0,0,0.03)'
              : 'transparent',
        },
      ]}>
      <AppText
        variant="body"
        style={{
          flex: 1,
          paddingRight: 12,
          color: theme.colors.textPrimary,
          fontWeight: selected ? '600' : '400',
          letterSpacing: selected ? -0.1 : 0,
        }}>
        {label}
      </AppText>
      <View
        style={[
          styles.radioOuter,
          {
            borderColor: selected ? theme.colors.primary : theme.colors.borderStrong,
            backgroundColor: selected ? theme.colors.primary : 'transparent',
          },
        ]}>
        {selected ? (
          <AppText style={[styles.radioCheck, { color: theme.colors.onPrimary }]}>✓</AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

function SectionLabel({ children, first }: { children: string; first?: boolean }) {
  const theme = useTheme();
  return (
    <AppText
      variant="overline"
      style={{
        letterSpacing: 1.4,
        marginBottom: theme.spacing.sm,
        marginTop: first ? 0 : theme.spacing.lg,
        color: theme.colors.textMuted,
      }}>
      {children}
    </AppText>
  );
}

function RecapShell({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.recapShell,
        {
          borderColor: theme.colors.border,
          backgroundColor: theme.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.88)',
        },
      ]}>
      {children}
    </View>
  );
}

function RecapRow({
  label,
  value,
  onPress,
  helperText,
  isLast,
}: {
  label: string;
  value: string;
  onPress?: () => void;
  helperText?: string;
  isLast?: boolean;
}) {
  const theme = useTheme();
  const rowStyle = [
    styles.recapPressable,
    {
      borderBottomColor: theme.colors.border,
      borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
    },
  ];

  const inner = (
    <>
      <View style={styles.recapTextCol}>
        <AppText variant="caption" color="muted" style={{ marginBottom: 3, letterSpacing: 0.2 }}>
          {label}
        </AppText>
        <AppText variant="body" style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>
          {value}
        </AppText>
        {helperText ? (
          <AppText variant="caption" color="muted" style={{ marginTop: 6, lineHeight: 16 }}>
            {helperText}
          </AppText>
        ) : null}
      </View>
      {onPress ? (
        <AppText variant="bodySmall" color="accent" style={{ fontWeight: '600', marginLeft: 8 }}>
          {copy.onboarding.recapEdit}
        </AppText>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityHint={copy.onboarding.steps.done.recapTapHint}
        onPress={onPress}
        style={({ pressed }) => [
          ...rowStyle,
          { backgroundColor: pressed ? theme.colors.primaryMuted : 'transparent' },
        ]}>
        {inner}
      </Pressable>
    );
  }

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={helperText ? `${label}: ${value}. ${helperText}` : `${label}: ${value}`}
      style={rowStyle}>
      {inner}
    </View>
  );
}

export function SetupWizardScreen({ initialProfile, onComplete, onSkip }: SetupWizardScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const timezone = useMemo(() => getDeviceTimezone(), []);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const lottieSize = Math.round(Math.min(200, windowWidth * 0.48, windowHeight * 0.22));
  const visualWrapSize = lottieSize + 36;

  const [stepIndex, setStepIndex] = useState(0);
  const stepId = STEPS[stepIndex];
  const total = STEPS.length;

  const [profile, setProfile] = useState<OnboardingProfile>(() => ({
    ...(initialProfile ?? {}),
    units: initialProfile?.units ?? 'metric',
  }));

  const fade = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const prevStepIndex = useRef(0);
  const isFirstStepPaint = useRef(true);
  const stepTransitionRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isFirstStepPaint.current) {
      isFirstStepPaint.current = false;
      prevStepIndex.current = stepIndex;
      return;
    }
    const forward = stepIndex > prevStepIndex.current;
    prevStepIndex.current = stepIndex;
    const shift = slideDistanceForWidth(windowWidth) * (forward ? 1 : -1);
    translateX.setValue(shift);
    fade.setValue(0.92);

    stepTransitionRef.current?.stop();
    const anim = Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: motionDuration.stepSlide,
        easing: easeStandard,
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: motionDuration.stepFade,
        easing: easeFade,
        useNativeDriver: true,
      }),
    ]);
    stepTransitionRef.current = anim;
    anim.start(({ finished }) => {
      if (finished) stepTransitionRef.current = null;
    });
    return () => {
      anim.stop();
    };
  }, [fade, stepIndex, translateX, windowWidth]);

  const persist = useCallback(
    async (next: OnboardingProfile) => {
      setProfile(next);
      await saveOnboardingProfile(next);
    },
    [setProfile],
  );

  const goToRecapStep = useCallback((field: Exclude<RecapFieldId, 'timezone'>) => {
    setStepIndex(RECAP_TO_STEP[field]);
  }, []);

  const goBack = useCallback(() => {
    setStepIndex(i => Math.max(0, i - 1));
  }, []);

  const canContinue = useMemo(() => {
    if (stepId === 'goalTime') return !!profile.goal && !!profile.minutesPerSession;
    if (stepId === 'experience') return !!profile.experienceLevel;
    if (stepId === 'plan')
      return !!profile.daysPerWeek && !!profile.units && !!profile.equipment;
    return true;
  }, [profile, stepId]);

  const goNext = useCallback(() => {
    if (stepId === 'done') {
      void saveOnboardingProfile(profile).then(() => onComplete(profile));
      return;
    }
    setStepIndex(i => Math.min(total - 1, i + 1));
  }, [onComplete, profile, stepId, total]);

  const scrollTopPad = insets.top + 40;
  const [floatingBarHeight, setFloatingBarHeight] = useState(0);
  const scrollBottomPad =
    floatingBarHeight > 0
      ? floatingBarHeight
      : theme.spacing.sm + 52 + theme.spacing.sm * 2 + insets.bottom;
  const stepCopy = copy.onboarding.steps[stepId];

  const recapRowsOrdered = useMemo(() => {
    const L = copy.onboarding.recapLabels;
    const g = profile.goal;
    const e = profile.experienceLevel;
    const unitsLabel =
      profile.units === 'metric'
        ? copy.onboarding.unitsOptions.metric
        : profile.units === 'imperial'
          ? copy.onboarding.unitsOptions.imperial
          : '—';
    return [
      { id: 'goal' as const, label: L.goal, value: g ? copy.onboarding.goalOptions[g] : '—' },
      {
        id: 'experience_level' as const,
        label: L.experience_level,
        value: e ? copy.onboarding.experienceOptions[e] : '—',
      },
      {
        id: 'minutes_per_day' as const,
        label: L.minutes_per_day,
        value: profile.minutesPerSession != null ? `${profile.minutesPerSession} min` : '—',
      },
      {
        id: 'days_per_week' as const,
        label: L.days_per_week,
        value: profile.daysPerWeek != null ? `${profile.daysPerWeek} days` : '—',
      },
      { id: 'units' as const, label: L.units, value: unitsLabel },
      {
        id: 'equipment' as const,
        label: L.equipment,
        value: profile.equipment ? copy.onboarding.equipmentOptions[profile.equipment] : '—',
      },
      { id: 'timezone' as const, label: L.timezone, value: timezone },
    ];
  }, [profile, timezone]);

  const renderSelectRows = <T,>(
    items: T[],
    renderItem: (item: T, index: number, isLast: boolean) => React.ReactNode,
  ) => (
    <SelectListShell>
      {items.map((item, index) => renderItem(item, index, index === items.length - 1))}
    </SelectListShell>
  );

  const content = (() => {
    switch (stepId) {
      case 'goalTime': {
        const goals: Array<{ id: OnboardingGoal; label: string }> = [
          { id: 'lose_fat', label: copy.onboarding.goalOptions.lose_fat },
          { id: 'build_muscle', label: copy.onboarding.goalOptions.build_muscle },
          { id: 'get_stronger', label: copy.onboarding.goalOptions.get_stronger },
          { id: 'mobility', label: copy.onboarding.goalOptions.mobility },
          { id: 'general_fitness', label: copy.onboarding.goalOptions.general_fitness },
        ];
        const mins: Array<NonNullable<OnboardingProfile['minutesPerSession']>> = [
          15, 20, 30, 45, 60,
        ];
        return (
          <View>
            <SectionLabel first>{copy.onboarding.steps.goalTime.goalLabel}</SectionLabel>
            {renderSelectRows(goals, (o, _i, isLast) => (
              <SelectRow
                key={o.id}
                label={o.label}
                selected={profile.goal === o.id}
                isLast={isLast}
                onPress={() => void persist({ ...profile, goal: o.id })}
              />
            ))}
            <SectionLabel>{copy.onboarding.steps.goalTime.minutesLabel}</SectionLabel>
            {renderSelectRows(mins, (m, _i, isLast) => (
              <SelectRow
                key={String(m)}
                label={`${m} minutes`}
                selected={profile.minutesPerSession === m}
                isLast={isLast}
                onPress={() => void persist({ ...profile, minutesPerSession: m })}
              />
            ))}
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center', marginTop: theme.spacing.lg }}>
              {copy.onboarding.later}
            </AppText>
          </View>
        );
      }
      case 'experience': {
        const options: Array<{ id: OnboardingExperienceLevel; label: string }> = [
          { id: 'beginner', label: copy.onboarding.experienceOptions.beginner },
          { id: 'intermediate', label: copy.onboarding.experienceOptions.intermediate },
          { id: 'advanced', label: copy.onboarding.experienceOptions.advanced },
        ];
        return renderSelectRows(options, (o, _i, isLast) => (
          <SelectRow
            key={o.id}
            label={o.label}
            selected={profile.experienceLevel === o.id}
            isLast={isLast}
            onPress={() => void persist({ ...profile, experienceLevel: o.id })}
          />
        ));
      }
      case 'plan': {
        const days: Array<NonNullable<OnboardingProfile['daysPerWeek']>> = [2, 3, 4, 5, 6];
        const equipment: Array<{ id: OnboardingEquipment; label: string }> = [
          { id: 'none', label: copy.onboarding.equipmentOptions.none },
          { id: 'dumbbells', label: copy.onboarding.equipmentOptions.dumbbells },
          { id: 'bands', label: copy.onboarding.equipmentOptions.bands },
          { id: 'full_gym', label: copy.onboarding.equipmentOptions.full_gym },
          { id: 'mixed', label: copy.onboarding.equipmentOptions.mixed },
        ];
        return (
          <View>
            <SectionLabel first>{copy.onboarding.steps.plan.daysLabel}</SectionLabel>
            {renderSelectRows(days, (d, _i, isLast) => (
              <SelectRow
                key={String(d)}
                label={`${d} days per week`}
                selected={profile.daysPerWeek === d}
                isLast={isLast}
                onPress={() => void persist({ ...profile, daysPerWeek: d })}
              />
            ))}
            <SectionLabel>{copy.onboarding.steps.plan.unitsLabel}</SectionLabel>
            {renderSelectRows(
              [
                { id: 'metric' as const, label: copy.onboarding.unitsOptions.metric },
                { id: 'imperial' as const, label: copy.onboarding.unitsOptions.imperial },
              ],
              (u, _i, isLast) => (
                <SelectRow
                  key={u.id}
                  label={u.label}
                  selected={profile.units === u.id}
                  isLast={isLast}
                  onPress={() => void persist({ ...profile, units: u.id })}
                />
              ),
            )}
            <SectionLabel>{copy.onboarding.steps.plan.equipmentLabel}</SectionLabel>
            {renderSelectRows(equipment, (o, _i, isLast) => (
              <SelectRow
                key={o.id}
                label={o.label}
                selected={profile.equipment === o.id}
                isLast={isLast}
                onPress={() => void persist({ ...profile, equipment: o.id })}
              />
            ))}
            <AppText variant="bodySmall" color="secondary" style={{ marginTop: theme.spacing.lg, lineHeight: 20 }}>
              {copy.onboarding.timezoneLine(timezone)}
            </AppText>
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center', marginTop: theme.spacing.md }}>
              {copy.onboarding.later}
            </AppText>
          </View>
        );
      }
      case 'done':
      default:
        return (
          <View>
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center', marginBottom: theme.spacing.md }}>
              {copy.onboarding.steps.done.recapTapHint}
            </AppText>
            <RecapShell>
              {recapRowsOrdered.map((row, i) => (
                <RecapRow
                  key={row.id}
                  label={row.label}
                  value={row.value}
                  helperText={row.id === 'timezone' ? copy.onboarding.recapTimezoneNote : undefined}
                  onPress={
                    row.id === 'timezone'
                      ? undefined
                      : () => goToRecapStep(row.id as Exclude<RecapFieldId, 'timezone'>)
                  }
                  isLast={i === recapRowsOrdered.length - 1}
                />
              ))}
            </RecapShell>
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center', marginTop: theme.spacing.lg }}>
              {copy.onboarding.later}
            </AppText>
          </View>
        );
    }
  })();

  const showHeroLottie = stepId !== 'done';

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <AmbientBackground />

      <View style={styles.shell}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.onboarding.skip}
          hitSlop={14}
          onPress={onSkip}
          style={({ pressed }) => [
            styles.skipFloating,
            {
              top: insets.top + 6,
              right: theme.layout.paddingHorizontal,
              opacity: pressed ? 0.65 : 1,
            },
          ]}>
          <AppText variant="bodySmall" color="accent" style={{ fontWeight: '600' }}>
            {copy.onboarding.skip}
          </AppText>
        </Pressable>

        <ScrollView
          style={styles.scroll}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{
            paddingTop: scrollTopPad,
            paddingBottom: scrollBottomPad,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <ScreenContent>
            <Animated.View style={{ opacity: fade, transform: [{ translateX }] }}>
              <View style={{ marginBottom: theme.spacing.md }}>
                <AppText
                  variant="overline"
                  style={{
                    textAlign: 'center',
                    letterSpacing: 2,
                    color: theme.colors.textMuted,
                    marginBottom: theme.spacing.sm,
                  }}>
                  {copy.onboarding.title}
                </AppText>
                <StepIndicator currentIndex={stepIndex} total={total} />
                <AppText variant="caption" color="muted" style={{ textAlign: 'center', marginTop: theme.spacing.sm }}>
                  {copy.onboarding.stepOf(stepIndex + 1, total)}
                </AppText>
              </View>

              {showHeroLottie ? (
                <View
                  style={[
                    styles.heroRing,
                    {
                      width: visualWrapSize,
                      height: visualWrapSize,
                      borderColor: theme.colors.borderStrong,
                      backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)',
                    },
                  ]}>
                  <LottieView
                    source={LOTTIE[stepIndex % LOTTIE.length]}
                    autoPlay
                    loop
                    resizeMode="contain"
                    style={{ width: lottieSize, height: lottieSize }}
                  />
                </View>
              ) : (
                <View style={{ height: theme.spacing.sm }} />
              )}

              <View style={{ marginBottom: theme.spacing.lg }}>
                <Heading level="h2" style={{ textAlign: 'center', marginBottom: theme.spacing.sm }}>
                  {stepCopy.title}
                </Heading>
                <AppText variant="body" color="secondary" style={{ textAlign: 'center', lineHeight: 22 }}>
                  {stepCopy.body}
                </AppText>
              </View>

              {content}
            </Animated.View>
          </ScreenContent>
        </ScrollView>

        <View
          pointerEvents="box-none"
          style={styles.floatingBar}
          onLayout={e => setFloatingBarHeight(Math.ceil(e.nativeEvent.layout.height))}>
          <ScreenContent
            style={{
              paddingTop: theme.spacing.sm,
              paddingBottom: theme.spacing.sm + insets.bottom,
            }}>
            <View style={styles.footerRow}>
              <Button
                variant="primary"
                size="sm"
                iconOnly
                leftIcon="chevron-back"
                accessibilityLabel={copy.onboarding.back}
                onPress={goBack}
                disabled={stepIndex === 0}
                style={styles.footerIconBtn}
              />

              <Button
                variant="primary"
                size="sm"
                onPress={goNext}
                disabled={!canContinue}
                style={styles.footerBtn}>
                {stepId === 'done' ? copy.onboarding.finish : copy.onboarding.next}
              </Button>
            </View>
          </ScreenContent>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  shell: { flex: 1, position: 'relative' },
  scroll: { flex: 1 },
  floatingBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 25,
  },
  skipFloating: {
    position: 'absolute',
    zIndex: 30,
    paddingVertical: 8,
    paddingLeft: 12,
  },
  ambientBlob: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  heroRing: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  stepDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stepConnector: {
    width: 28,
    height: 2,
    marginHorizontal: 4,
    borderRadius: 1,
  },
  selectListShell: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCheck: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: -1,
  },
  recapShell: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  recapPressable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  recapTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  footerBtn: {
    flex: 1,
    minWidth: 0,
  },
  footerIconBtn: {
    flexShrink: 0,
  },
});

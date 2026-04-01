import { BlurView } from '@react-native-community/blur';
import LottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContent } from '../../components/layout';
import { AppText, Button, Heading, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import type {
  OnboardingEquipment,
  OnboardingGoal,
  OnboardingProfile,
} from '../../storage/onboardingStorage';
import { saveOnboardingProfile } from '../../storage/onboardingStorage';

type StepId = 'name' | 'goal' | 'schedule' | 'equipment' | 'done';

export type SetupWizardScreenProps = {
  initialProfile?: OnboardingProfile;
  onComplete: (profile: OnboardingProfile) => void;
  onSkip: () => void;
};

const STEPS: StepId[] = ['name', 'goal', 'schedule', 'equipment', 'done'];
const LOTTIE = [
  require('../../assets/lottie/welcome-1.json'),
  require('../../assets/lottie/welcome-2.json'),
  require('../../assets/lottie/welcome-3.json'),
] as const;

function PillOption({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          borderRadius: theme.radii.full,
          borderColor: selected ? theme.colors.primary : theme.colors.borderStrong,
          backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surfaceElevated,
          opacity: pressed ? 0.9 : 1,
        },
      ]}>
      <AppText
        variant="bodySmall"
        style={{
          color: theme.colors.textPrimary,
          fontWeight: selected ? '700' : '600',
        }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function SetupWizardScreen({ initialProfile, onComplete, onSkip }: SetupWizardScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [stepIndex, setStepIndex] = useState(0);
  const stepId = STEPS[stepIndex];
  const total = STEPS.length;

  const [profile, setProfile] = useState<OnboardingProfile>(() => initialProfile ?? {});

  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    fade.setValue(0.92);
    Animated.spring(fade, {
      toValue: 1,
      friction: 7,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [fade, stepIndex]);

  const persist = useCallback(
    async (next: OnboardingProfile) => {
      setProfile(next);
      await saveOnboardingProfile(next);
    },
    [setProfile],
  );

  const goBack = useCallback(() => {
    setStepIndex(i => Math.max(0, i - 1));
  }, []);

  const canContinue = useMemo(() => {
    if (stepId === 'name') return (profile.name ?? '').trim().length >= 1;
    if (stepId === 'goal') return !!profile.goal;
    if (stepId === 'schedule') return !!profile.daysPerWeek && !!profile.minutesPerSession;
    if (stepId === 'equipment') return !!profile.equipment;
    return true;
  }, [profile, stepId]);

  const goNext = useCallback(() => {
    if (stepId === 'done') {
      onComplete(profile);
      return;
    }
    setStepIndex(i => Math.min(total - 1, i + 1));
  }, [onComplete, profile, stepId, total]);

  const progressPct = Math.round(((stepIndex + 1) / total) * 100);
  const footerBottomPad = Math.max(insets.bottom, theme.spacing.sm);

  const stepCopy = copy.onboarding.steps[stepId];

  const content = (() => {
    switch (stepId) {
      case 'name':
        return (
          <View style={{ gap: theme.spacing.lg }}>
            <TextField
              label={copy.onboarding.steps.name.label}
              placeholder={copy.onboarding.steps.name.placeholder}
              value={profile.name ?? ''}
              onChangeText={text => {
                void persist({ ...profile, name: text });
              }}
              autoCapitalize="words"
              returnKeyType="done"
            />
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center' }}>
              {copy.onboarding.later}
            </AppText>
          </View>
        );
      case 'goal': {
        const options: Array<{ id: OnboardingGoal; label: string }> = [
          { id: 'lose_fat', label: copy.onboarding.goalOptions.lose_fat },
          { id: 'build_muscle', label: copy.onboarding.goalOptions.build_muscle },
          { id: 'get_stronger', label: copy.onboarding.goalOptions.get_stronger },
          { id: 'mobility', label: copy.onboarding.goalOptions.mobility },
          { id: 'general_fitness', label: copy.onboarding.goalOptions.general_fitness },
        ];
        return (
          <View style={styles.pillsWrap}>
            {options.map(o => (
              <PillOption
                key={o.id}
                label={o.label}
                selected={profile.goal === o.id}
                onPress={() => void persist({ ...profile, goal: o.id })}
              />
            ))}
          </View>
        );
      }
      case 'schedule': {
        const days: Array<OnboardingProfile['daysPerWeek']> = [2, 3, 4, 5, 6];
        const mins: Array<OnboardingProfile['minutesPerSession']> = [15, 20, 30, 45, 60];
        return (
          <View style={{ gap: theme.spacing.lg }}>
            <View style={{ gap: theme.spacing.sm }}>
              <AppText variant="bodySmall" color="secondary" style={{ fontWeight: '700' }}>
                {copy.onboarding.steps.schedule.daysLabel}
              </AppText>
              <View style={styles.pillsWrap}>
                {days.map(d => (
                  <PillOption
                    key={String(d)}
                    label={`${d} days`}
                    selected={profile.daysPerWeek === d}
                    onPress={() => void persist({ ...profile, daysPerWeek: d })}
                  />
                ))}
              </View>
            </View>
            <View style={{ gap: theme.spacing.sm }}>
              <AppText variant="bodySmall" color="secondary" style={{ fontWeight: '700' }}>
                {copy.onboarding.steps.schedule.minutesLabel}
              </AppText>
              <View style={styles.pillsWrap}>
                {mins.map(m => (
                  <PillOption
                    key={String(m)}
                    label={`${m} min`}
                    selected={profile.minutesPerSession === m}
                    onPress={() => void persist({ ...profile, minutesPerSession: m })}
                  />
                ))}
              </View>
            </View>
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center' }}>
              {copy.onboarding.later}
            </AppText>
          </View>
        );
      }
      case 'equipment': {
        const options: Array<{ id: OnboardingEquipment; label: string }> = [
          { id: 'none', label: copy.onboarding.equipmentOptions.none },
          { id: 'dumbbells', label: copy.onboarding.equipmentOptions.dumbbells },
          { id: 'bands', label: copy.onboarding.equipmentOptions.bands },
          { id: 'full_gym', label: copy.onboarding.equipmentOptions.full_gym },
          { id: 'mixed', label: copy.onboarding.equipmentOptions.mixed },
        ];
        return (
          <View style={styles.pillsWrap}>
            {options.map(o => (
              <PillOption
                key={o.id}
                label={o.label}
                selected={profile.equipment === o.id}
                onPress={() => void persist({ ...profile, equipment: o.id })}
              />
            ))}
          </View>
        );
      }
      case 'done':
      default:
        return (
          <View style={{ gap: theme.spacing.md, alignItems: 'center' }}>
            <AppText variant="body" color="secondary" style={{ textAlign: 'center' }}>
              {copy.onboarding.steps.done.body}
            </AppText>
            <AppText variant="bodySmall" color="muted" style={{ textAlign: 'center' }}>
              {copy.onboarding.later}
            </AppText>
          </View>
        );
    }
  })();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <ScreenContent style={{ paddingTop: theme.layout.paddingVertical }}>
          <View style={{ alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
            <AppText variant="bodySmall" color="secondary" style={{ fontWeight: '700' }}>
              {copy.onboarding.title}
            </AppText>

            <View
              style={[
                styles.progressTrack,
                { backgroundColor: theme.colors.border, borderRadius: theme.radii.full },
              ]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPct}%`,
                    backgroundColor: theme.colors.primary,
                    borderRadius: theme.radii.full,
                  },
                ]}
              />
            </View>

            <AppText variant="bodySmall" color="muted">
              {copy.onboarding.stepOf(stepIndex + 1, total)}
            </AppText>
          </View>

          <Animated.View style={{ opacity: fade }}>
            <View
              style={[
                styles.visualWrap,
                { backgroundColor: theme.colors.primaryMuted, borderRadius: theme.radii.xl },
              ]}>
              <LottieView
                source={LOTTIE[stepIndex % LOTTIE.length]}
                autoPlay
                loop
                resizeMode="contain"
                style={styles.lottie}
              />
            </View>

            <View style={{ alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.xl }}>
              <Heading level="h2" style={{ textAlign: 'center' }}>
                {stepCopy.title}
              </Heading>
              <AppText variant="body" color="secondary" style={{ textAlign: 'center' }}>
                {stepCopy.body}
              </AppText>
            </View>

            {content}
          </Animated.View>
        </ScreenContent>

        <View
          style={[
            styles.footerChrome,
            {
              borderTopColor: theme.colors.border,
              paddingBottom: footerBottomPad,
            },
          ]}>
          {Platform.OS === 'ios' ? (
            <BlurView
              style={StyleSheet.absoluteFill}
              blurType={theme.isDark ? 'materialDark' : 'materialLight'}
              blurAmount={18}
              reducedTransparencyFallbackColor={theme.colors.surfaceElevated}
            />
          ) : (
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(28, 28, 26, 0.94)'
                    : 'rgba(248, 246, 242, 0.97)',
                },
              ]}
            />
          )}

          <ScreenContent style={{ paddingTop: theme.spacing.md }}>
            <View style={styles.footerRow}>
              <Button
                variant="ghost"
                onPress={goBack}
                disabled={stepIndex === 0}
                style={{ borderRadius: theme.radii.full }}>
                {copy.onboarding.back}
              </Button>

              <Button
                variant="primary"
                onPress={goNext}
                disabled={!canContinue}
                style={{ borderRadius: theme.radii.full }}>
                {stepId === 'done' ? copy.onboarding.finish : copy.onboarding.next}
              </Button>
            </View>

            <Pressable
              onPress={onSkip}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.skipLink,
                { opacity: pressed ? 0.7 : 1, paddingVertical: theme.spacing.sm },
              ]}>
              <AppText variant="bodySmall" color="secondary">
                {copy.onboarding.skip}
              </AppText>
            </Pressable>
          </ScreenContent>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  visualWrap: {
    alignSelf: 'center',
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 18,
  },
  lottie: {
    width: 220,
    height: 220,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: 10,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  pill: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  footerChrome: {
    position: 'relative',
    overflow: 'hidden',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  skipLink: {
    alignItems: 'center',
    marginTop: 4,
  },
});


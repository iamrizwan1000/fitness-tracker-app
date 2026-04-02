import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme as NavDefaultTheme, DarkTheme as NavDarkTheme } from '@react-navigation/native';
import { useAuth } from '../auth/AuthContext';
import { easeStandard, motionDuration } from '../lib/motion';
import { syncOnboardingProfile } from '../onboarding/syncOnboardingProfile';
import { AuthStackNavigator } from '../navigation/AuthStack';
import { MainAppActionsProvider } from '../navigation/MainAppActionsContext';
import { MainTabsNavigator } from '../navigation/MainTabs';
import { SetupWizardScreen } from '../screens/onboarding/SetupWizardScreen';
import { useTheme } from '../theme';
import {
  isOnboardingCompleted,
  loadOnboardingProfile,
  markOnboardingCompleted,
  type OnboardingProfile,
} from '../storage/onboardingStorage';

type PostAuthGateProps = {
  onReplayWelcome: () => void;
};

/**
 * After the marketing welcome, the user reaches auth. Training onboarding (SetupWizard)
 * runs only once they are signed in and local completion is still pending — then we
 * sync to PUT /me/profile via syncOnboardingProfile.
 */
export function PostAuthGate({ onReplayWelcome }: PostAuthGateProps) {
  const theme = useTheme();
  const { token, ready } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const [initialProfile, setInitialProfile] = useState<OnboardingProfile | null>(null);

  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const suppressNextEnter = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setOnboardingDone(null);
    Promise.all([isOnboardingCompleted(), loadOnboardingProfile()]).then(([done, profile]) => {
      if (!cancelled) {
        setOnboardingDone(done);
        setInitialProfile(profile);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const runContentEnter = useCallback(() => {
    contentAnimRef.current?.stop();
    contentOpacity.setValue(0);
    contentAnimRef.current = Animated.timing(contentOpacity, {
      toValue: 1,
      duration: motionDuration.contentEnter,
      easing: easeStandard,
      useNativeDriver: true,
    });
    contentAnimRef.current.start(({ finished }) => {
      if (finished) contentAnimRef.current = null;
    });
  }, [contentOpacity]);

  useEffect(() => {
    if (!ready || onboardingDone === null) return;
    if (suppressNextEnter.current) {
      suppressNextEnter.current = false;
      return;
    }
    runContentEnter();
  }, [ready, onboardingDone, token, runContentEnter]);

  const finishOnboarding = useCallback(async () => {
    await markOnboardingCompleted();
    if (token) {
      try {
        await syncOnboardingProfile(token);
      } catch (e) {
        if (__DEV__) {
          console.warn('Onboarding profile sync failed', e);
        }
      }
    }
    contentAnimRef.current?.stop();
    contentAnimRef.current = Animated.timing(contentOpacity, {
      toValue: 0,
      duration: motionDuration.crossfadeOut,
      easing: easeStandard,
      useNativeDriver: true,
    });
    contentAnimRef.current.start(({ finished }) => {
      if (!finished) return;
      suppressNextEnter.current = true;
      setOnboardingDone(true);
      contentOpacity.setValue(0);
      requestAnimationFrame(() => {
        contentAnimRef.current = Animated.timing(contentOpacity, {
          toValue: 1,
          duration: motionDuration.crossfadeIn,
          easing: easeStandard,
          useNativeDriver: true,
        });
        contentAnimRef.current.start(({ finished: done }) => {
          if (done) contentAnimRef.current = null;
        });
      });
    });
  }, [token, contentOpacity]);

  const navTheme = useMemo(
    () =>
      theme.isDark
        ? {
            ...NavDarkTheme,
            colors: {
              ...NavDarkTheme.colors,
              primary: theme.colors.primary,
              background: theme.colors.background,
              card: theme.colors.surface,
              text: theme.colors.textPrimary,
              border: theme.colors.border,
              notification: theme.colors.danger,
            },
          }
        : {
            ...NavDefaultTheme,
            colors: {
              ...NavDefaultTheme.colors,
              primary: theme.colors.primary,
              background: theme.colors.background,
              card: theme.colors.surface,
              text: theme.colors.textPrimary,
              border: theme.colors.border,
              notification: theme.colors.danger,
            },
          },
    [theme],
  );

  if (!ready || onboardingDone === null) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <Animated.View style={[styles.fill, { opacity: contentOpacity, backgroundColor: theme.colors.background }]}>
      {token && !onboardingDone ? (
        <SetupWizardScreen
          initialProfile={initialProfile ?? undefined}
          onSkip={() => void finishOnboarding()}
          onComplete={() => void finishOnboarding()}
        />
      ) : (
        <MainAppActionsProvider onReplayWelcome={onReplayWelcome}>
          <NavigationContainer theme={navTheme}>
            {token ? <MainTabsNavigator /> : <AuthStackNavigator />}
          </NavigationContainer>
        </MainAppActionsProvider>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fill: {
    flex: 1,
  },
});

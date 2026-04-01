/**
 * @format
 */

import { NavigationContainer, DefaultTheme as NavDefaultTheme, DarkTheme as NavDarkTheme } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { AuthStackNavigator } from './src/navigation/AuthStack';
import { MainStackNavigator } from './src/navigation/MainStack';
import { ThemeProvider, useTheme } from './src/theme';
import { WelcomeScreen } from './src/screens/welcome/WelcomeScreen';
import { isWelcomeCompleted, markWelcomeCompleted } from './src/storage/welcomeStorage';
import { SetupWizardScreen } from './src/screens/onboarding/SetupWizardScreen';
import {
  isOnboardingCompleted,
  loadOnboardingProfile,
  markOnboardingCompleted,
} from './src/storage/onboardingStorage';

type AppGate = 'loading' | 'welcome' | 'setup' | 'app';

function ThemedStatusBar() {
  const theme = useTheme();
  return (
    <StatusBar
      barStyle={theme.isDark ? 'light-content' : 'dark-content'}
      backgroundColor={theme.colors.background}
    />
  );
}

function AppNavigation({ onReplayWelcome }: { onReplayWelcome: () => void }) {
  const theme = useTheme();
  const { token, ready } = useAuth();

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

  if (!ready) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {token ? (
        <MainStackNavigator onReplayWelcome={onReplayWelcome} />
      ) : (
        <AuthStackNavigator />
      )}
    </NavigationContainer>
  );
}

function AppShell() {
  const theme = useTheme();
  const [gate, setGate] = useState<AppGate>('loading');
  const [onboardingProfile, setOnboardingProfile] = useState<null | Awaited<
    ReturnType<typeof loadOnboardingProfile>
  >>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([isWelcomeCompleted(), isOnboardingCompleted(), loadOnboardingProfile()]).then(
      ([welcomeDone, onboardingDone, profile]) => {
        if (cancelled) return;
        setOnboardingProfile(profile);
        if (!welcomeDone) setGate('welcome');
        else if (!onboardingDone) setGate('setup');
        else setGate('app');
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const completeWelcome = useCallback(async () => {
    await markWelcomeCompleted();
    const onboardingDone = await isOnboardingCompleted();
    setGate(onboardingDone ? 'app' : 'setup');
  }, []);

  const resetWelcome = useCallback(() => {
    setGate('welcome');
  }, []);

  if (gate === 'loading') {
    return (
      <View
        style={[
          styles.container,
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}>
        <StatusBar
          barStyle={theme.isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.colors.background}
        />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (gate === 'welcome') {
    return (
      <View style={styles.container}>
        <ThemedStatusBar />
        <WelcomeScreen onComplete={completeWelcome} />
      </View>
    );
  }

  if (gate === 'setup') {
    return (
      <View style={styles.container}>
        <ThemedStatusBar />
        <SetupWizardScreen
          initialProfile={onboardingProfile ?? undefined}
          onSkip={async () => {
            await markOnboardingCompleted();
            setGate('app');
          }}
          onComplete={async profile => {
            setOnboardingProfile(profile);
            await markOnboardingCompleted();
            setGate('app');
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ThemedStatusBar />
      <AuthProvider>
        <AppNavigation onReplayWelcome={resetWelcome} />
      </AuthProvider>
    </View>
  );
}

function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ThemeProvider initialColorMode="system">
          <AppShell />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;

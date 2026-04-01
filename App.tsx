/**
 * App flow (see PostAuthGate for post-auth onboarding):
 * loading → welcome (first launch only) → app shell with AuthProvider
 *   → if signed in and training onboarding not finished → SetupWizard
 *   → else Main stack (signed in) or Auth stack (signed out)
 *
 * Log out returns to the login screen; onboarding is not repeated once completed.
 * Register / log in: if onboarding is still pending, SetupWizard appears next.
 *
 * @format
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/auth/AuthContext';
import { PostAuthGate } from './src/app/PostAuthGate';
import { easeStandard, motionDuration } from './src/lib/motion';
import { ThemeProvider, useTheme } from './src/theme';
import { WelcomeScreen } from './src/screens/welcome/WelcomeScreen';
import { isWelcomeCompleted, markWelcomeCompleted } from './src/storage/welcomeStorage';

type AppGate = 'loading' | 'welcome' | 'app';

function ThemedStatusBar() {
  const theme = useTheme();
  return (
    <StatusBar
      barStyle={theme.isDark ? 'light-content' : 'dark-content'}
      backgroundColor={theme.colors.background}
    />
  );
}

function AppShell() {
  const theme = useTheme();
  const [gate, setGate] = useState<AppGate>('loading');
  const screenOpacity = useRef(new Animated.Value(0)).current;
  const didEnterMainContent = useRef(false);
  const gateAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    let cancelled = false;
    isWelcomeCompleted().then(done => {
      if (cancelled) return;
      setGate(done ? 'app' : 'welcome');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** First paint after loading: fade welcome or app shell in. */
  useEffect(() => {
    if (gate === 'loading' || didEnterMainContent.current) return;
    didEnterMainContent.current = true;
    screenOpacity.setValue(0);
    gateAnimRef.current?.stop();
    gateAnimRef.current = Animated.timing(screenOpacity, {
      toValue: 1,
      duration: motionDuration.shellEnter,
      easing: easeStandard,
      useNativeDriver: true,
    });
    gateAnimRef.current.start(({ finished }) => {
      if (finished) gateAnimRef.current = null;
    });
  }, [gate, screenOpacity]);

  const crossfadeGate = useCallback(
    (next: 'welcome' | 'app') => {
      gateAnimRef.current?.stop();
      gateAnimRef.current = Animated.timing(screenOpacity, {
        toValue: 0,
        duration: motionDuration.crossfadeOut,
        easing: easeStandard,
        useNativeDriver: true,
      });
      gateAnimRef.current.start(({ finished }) => {
        if (!finished) return;
        setGate(next);
        screenOpacity.setValue(0);
        gateAnimRef.current = Animated.timing(screenOpacity, {
          toValue: 1,
          duration: motionDuration.crossfadeIn,
          easing: easeStandard,
          useNativeDriver: true,
        });
        gateAnimRef.current.start(({ finished: done }) => {
          if (done) gateAnimRef.current = null;
        });
      });
    },
    [screenOpacity],
  );

  const completeWelcome = useCallback(async () => {
    await markWelcomeCompleted();
    crossfadeGate('app');
  }, [crossfadeGate]);

  const resetWelcome = useCallback(() => {
    crossfadeGate('welcome');
  }, [crossfadeGate]);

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

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ThemedStatusBar />
      <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
        {gate === 'welcome' ? (
          <WelcomeScreen onComplete={completeWelcome} />
        ) : (
          <AuthProvider>
            <PostAuthGate onReplayWelcome={resetWelcome} />
          </AuthProvider>
        )}
      </Animated.View>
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

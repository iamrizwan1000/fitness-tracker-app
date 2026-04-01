import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { ScreenContent, SurfaceCard } from '../components/layout';
import { AppText, Button, Heading } from '../components/ui';
import { copy } from '../config/copy';
import { clearOnboardingLocalState } from '../storage/onboardingStorage';
import { resetWelcomeCompletion } from '../storage/welcomeStorage';
import { ThemeShowcaseScreen } from './ThemeShowcaseScreen';
import { useTheme } from '../theme';

type HomePlaceholderScreenProps = {
  onResetWelcome?: () => void;
};

export function HomePlaceholderScreen({ onResetWelcome }: HomePlaceholderScreenProps) {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const [showThemeDev, setShowThemeDev] = useState(false);

  const handleReplayWelcome = useCallback(async () => {
    await resetWelcomeCompletion();
    // Clear onboarding too so after welcome you can run through sign-in → training setup again.
    await clearOnboardingLocalState();
    onResetWelcome?.();
  }, [onResetWelcome]);

  const handleLogout = useCallback(async () => {
    await signOut();
  }, [signOut]);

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

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxxl,
          },
        ]}>
        <ScreenContent style={{ gap: theme.spacing.xl }}>
          {user ? (
            <View style={{ gap: theme.spacing.sm }}>
              <AppText variant="overline" color="muted">
                {copy.home.heroEyebrow}
              </AppText>
              <Heading level="h1" style={{ color: theme.colors.textPrimary }}>
                {copy.home.heroGreeting(user.name)}
              </Heading>
              <AppText variant="body" color="secondary">
                {copy.home.heroSub}
              </AppText>
            </View>
          ) : null}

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
});

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, LogOut, Monitor, Moon, Shield, Sun, UserX } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button, IconBubble } from '../../components/ui';
import { copy } from '../../config/copy';
import type { SettingsStackParamList } from '../../navigation/types';
import { colorsConfig, useTheme, useThemeMode, type ColorMode } from '../../theme';
import { clearOnboardingLocalState } from '../../storage/onboardingStorage';
import { resetWelcomeCompletion } from '../../storage/welcomeStorage';
import { useMainAppActions } from '../../navigation/MainAppActionsContext';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'SettingsMain'>;

function ThemeModePreviewStrip({ mode }: { mode: ColorMode }) {
  const L = colorsConfig.light;
  const D = colorsConfig.dark;
  if (mode === 'light') {
    return (
      <View style={{ height: 34, borderRadius: 10, overflow: 'hidden', backgroundColor: L.surface }}>
        <View
          style={{
            height: 8,
            backgroundColor: L.surfaceSoft,
            marginHorizontal: 8,
            marginTop: 7,
            borderRadius: 4,
          }}
        />
        <View style={{ flex: 1 }} />
        <View
          style={{
            height: 4,
            marginHorizontal: 8,
            marginBottom: 6,
            borderRadius: 2,
            backgroundColor: L.border,
          }}
        />
      </View>
    );
  }
  if (mode === 'dark') {
    return (
      <View style={{ height: 34, borderRadius: 10, overflow: 'hidden', backgroundColor: D.background }}>
        <View
          style={{
            height: 8,
            backgroundColor: D.surfaceElevated,
            marginHorizontal: 8,
            marginTop: 7,
            borderRadius: 4,
          }}
        />
        <View style={{ flex: 1 }} />
        <View
          style={{
            height: 4,
            marginHorizontal: 8,
            marginBottom: 6,
            borderRadius: 2,
            backgroundColor: D.borderStrong,
          }}
        />
      </View>
    );
  }
  return (
    <View style={{ height: 34, borderRadius: 10, overflow: 'hidden', flexDirection: 'row' }}>
      <View style={{ flex: 1, backgroundColor: L.surface, paddingTop: 7, paddingLeft: 7 }}>
        <View style={{ height: 7, backgroundColor: L.surfaceSoft, borderRadius: 3, width: '72%' }} />
      </View>
      <View style={{ flex: 1, backgroundColor: D.background, paddingTop: 7, paddingLeft: 7 }}>
        <View style={{ height: 7, backgroundColor: D.surfaceElevated, borderRadius: 3, width: '72%' }} />
      </View>
    </View>
  );
}

/** Below this width, theme options use full-width rows instead of three squeezed columns. */
const APPEARANCE_COMPACT_BREAKPOINT = 420;

export function SettingsScreen({ navigation }: { navigation: Nav }) {
  const { onReplayWelcome } = useMainAppActions();
  const { width: windowWidth } = useWindowDimensions();
  const compactAppearance = windowWidth < APPEARANCE_COMPACT_BREAKPOINT;
  const theme = useTheme();
  const { colorMode, setColorMode } = useThemeMode();
  const { user, signOut } = useAuth();
  const isAdmin = user?.is_admin === true;
  const [mode, setMode] = useState<ColorMode>(colorMode);

  React.useEffect(() => {
    setMode(colorMode);
  }, [colorMode]);

  const applyMode = useCallback(
    (next: ColorMode) => {
      setMode(next);
      setColorMode(next);
    },
    [setColorMode],
  );

  const handleLogout = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const handleReplayWelcome = useCallback(async () => {
    await resetWelcomeCompletion();
    await clearOnboardingLocalState();
    onReplayWelcome();
  }, [onReplayWelcome]);

  const appearanceModes = useMemo(
    () =>
      [
        { value: 'system' as const, label: copy.settings.modeSystem, sub: copy.settings.modeSystemSub, Icon: Monitor },
        { value: 'light' as const, label: copy.settings.modeLight, sub: copy.settings.modeLightSub, Icon: Sun },
        { value: 'dark' as const, label: copy.settings.modeDark, sub: copy.settings.modeDarkSub, Icon: Moon },
      ] as const,
    [],
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          <SurfaceCard variant="elevated" style={{ gap: theme.spacing.md }}>
            <View style={{ gap: theme.spacing.xs }}>
              <AppText variant="label" color="secondary">
                {copy.settings.appearanceSection}
              </AppText>
              <AppText variant="caption" color="muted" style={{ lineHeight: 18 }}>
                {copy.settings.appearanceHint}
              </AppText>
            </View>
            <View style={[styles.appearanceRow, compactAppearance && styles.appearanceColumn]}>
              {appearanceModes.map(({ value: optionValue, label, sub, Icon }) => {
                const selected = mode === optionValue;
                const tileStyle = [
                  compactAppearance ? styles.modeTileCompact : styles.modeTileGrid,
                  {
                    borderColor: selected ? theme.colors.accent : theme.colors.border,
                    borderWidth: selected ? 2 : StyleSheet.hairlineWidth * 2,
                    backgroundColor: selected ? theme.colors.accentMuted : theme.colors.surfaceSoft,
                    padding: theme.spacing.sm,
                    borderRadius: theme.radii.md,
                    gap: compactAppearance ? theme.spacing.md : theme.spacing.sm,
                  },
                ];
                return (
                  <PressableScale
                    key={optionValue}
                    pressedScale={0.97}
                    onPress={() => applyMode(optionValue)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`${label}. ${sub}`}
                    style={compactAppearance ? styles.modeTileWrapFull : styles.modeTileWrap}>
                    <View style={tileStyle}>
                      <View style={compactAppearance ? styles.modePreviewSlot : undefined}>
                        <ThemeModePreviewStrip mode={optionValue} />
                      </View>
                      {compactAppearance ? (
                        <Icon
                          size={22}
                          color={selected ? theme.colors.accent : theme.colors.textSecondary}
                          strokeWidth={selected ? 2.25 : 2}
                        />
                      ) : null}
                      <View
                        style={[
                          styles.modeTileBody,
                          compactAppearance && styles.modeTileBodyCompact,
                        ]}>
                        {!compactAppearance ? (
                          <Icon
                            size={22}
                            color={selected ? theme.colors.accent : theme.colors.textSecondary}
                            strokeWidth={selected ? 2.25 : 2}
                          />
                        ) : null}
                        <AppText
                          variant="caption"
                          numberOfLines={compactAppearance ? 2 : 1}
                          style={{
                            fontWeight: selected ? '700' : '600',
                            textAlign: compactAppearance ? 'left' : 'center',
                          }}
                          color={selected ? 'primary' : 'secondary'}>
                          {label}
                        </AppText>
                        <AppText
                          variant="caption"
                          color="muted"
                          style={[styles.modeSub, compactAppearance && styles.modeSubCompact]}
                          numberOfLines={2}>
                          {sub}
                        </AppText>
                      </View>
                    </View>
                  </PressableScale>
                );
              })}
            </View>
          </SurfaceCard>

          {user ? (
            <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {copy.settings.accountSection}
              </AppText>
              <AppText variant="bodySmall" color="secondary">
                {copy.settings.signedInAs(user.name, user.email)}
              </AppText>
            </SurfaceCard>
          ) : null}

          <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
            <AppText variant="label" color="secondary">
              {copy.settings.privacySection}
            </AppText>
            <PressableScale
              pressedScale={0.99}
              onPress={() => navigation.navigate('BlockedUsers')}
              accessibilityRole="button"
              accessibilityLabel={copy.settings.openBlocked}>
              <View style={styles.row}>
                <IconBubble icon={UserX} size="sm" tone="muted" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="body" style={{ fontWeight: '600' }}>
                    {copy.settings.openBlocked}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.settings.openBlockedSub}
                  </AppText>
                </View>
                <ChevronRight size={20} color={theme.colors.textMuted} strokeWidth={2} />
              </View>
            </PressableScale>
            {isAdmin ? (
              <PressableScale
                pressedScale={0.99}
                onPress={() => navigation.navigate('AdminHiddenChallenges')}
                accessibilityRole="button"
                accessibilityLabel={copy.settings.openAdminHidden}>
                <View style={styles.row}>
                  <IconBubble icon={Shield} size="sm" tone="primary" />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppText variant="body" style={{ fontWeight: '600' }}>
                      {copy.settings.openAdminHidden}
                    </AppText>
                    <AppText variant="caption" color="muted">
                      {copy.settings.openAdminHiddenSub}
                    </AppText>
                  </View>
                  <ChevronRight size={20} color={theme.colors.textMuted} strokeWidth={2} />
                </View>
              </PressableScale>
            ) : null}
          </SurfaceCard>

          <View style={{ gap: theme.spacing.sm }}>
            <Button variant="outline" fullWidth onPress={handleLogout} leftIcon={<LogOut size={18} color={theme.colors.accent} />}>
              {copy.home.logOut}
            </Button>
            <AppText variant="caption" color="muted" style={{ textAlign: 'center' }}>
              {copy.home.logOutHint}
            </AppText>
          </View>

          {__DEV__ ? (
            <SurfaceCard variant="inset" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {copy.settings.devSection}
              </AppText>
              <Button variant="secondary" fullWidth onPress={() => navigation.navigate('ThemeShowcase')}>
                {copy.home.themeTools}
              </Button>
              <Button variant="outline" fullWidth onPress={() => void handleReplayWelcome()}>
                {copy.home.replayWelcome}
              </Button>
            </SurfaceCard>
          ) : null}
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appearanceRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  appearanceColumn: {
    flexDirection: 'column',
  },
  modeTileWrap: {
    flex: 1,
    minWidth: 0,
  },
  modeTileWrapFull: {
    alignSelf: 'stretch',
    width: '100%',
  },
  modeTileGrid: {
    flex: 1,
    flexDirection: 'column',
  },
  modeTileCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  modePreviewSlot: {
    width: 92,
    flexShrink: 0,
  },
  modeTileBody: {
    alignItems: 'center',
    gap: 2,
  },
  modeTileBodyCompact: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  modeSub: {
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 14,
  },
  modeSubCompact: {
    textAlign: 'left',
  },
});

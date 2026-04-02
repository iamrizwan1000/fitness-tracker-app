import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  BarChart3,
  ChevronRight,
  Shield,
  Trophy,
  UserX,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, IconBubble } from '../../components/ui';
import { copy } from '../../config/copy';
import type { EngageStackParamList, MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<EngageStackParamList, 'EngageHome'>;

export function EngageHomeScreen({ navigation }: { navigation: Nav }) {
  const theme = useTheme();
  const { user } = useAuth();
  const isAdmin = user?.is_admin === true;
  const tabNav = navigation.getParent<BottomTabNavigationProp<MainTabParamList>>();

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          <SurfaceCard variant="elevated" style={{ gap: theme.spacing.md }}>
            <AppText variant="overline" color="secondary" style={{ letterSpacing: 0.8 }}>
              {copy.home.engagementEyebrow}
            </AppText>
            <PressableScale
              pressedScale={0.99}
              onPress={() => navigation.navigate('WeeklyRecap')}
              accessibilityRole="button"
              accessibilityLabel={copy.home.openWeeklyRecap}>
              <View style={styles.row}>
                <IconBubble icon={BarChart3} size="sm" tone="primary" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="body" style={{ fontWeight: '600' }}>
                    {copy.home.openWeeklyRecap}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.home.weeklyRecapCardSub}
                  </AppText>
                </View>
                <ChevronRight size={20} color={theme.colors.textMuted} strokeWidth={2} />
              </View>
            </PressableScale>
            <PressableScale
              pressedScale={0.99}
              onPress={() => navigation.navigate('Challenges')}
              accessibilityRole="button"
              accessibilityLabel={copy.home.openChallenges}>
              <View style={styles.row}>
                <IconBubble icon={Trophy} size="sm" tone="warm" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="body" style={{ fontWeight: '600' }}>
                    {copy.home.openChallenges}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.home.challengesCardSub}
                  </AppText>
                </View>
                <ChevronRight size={20} color={theme.colors.textMuted} strokeWidth={2} />
              </View>
            </PressableScale>
            <PressableScale
              pressedScale={0.99}
              onPress={() => tabNav?.navigate('Settings', { screen: 'BlockedUsers' })}
              accessibilityRole="button"
              accessibilityLabel={copy.home.openBlockedUsers}>
              <View style={styles.row}>
                <IconBubble icon={UserX} size="sm" tone="muted" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText variant="body" style={{ fontWeight: '600' }}>
                    {copy.home.openBlockedUsers}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.home.blockedUsersCardSub}
                  </AppText>
                </View>
                <ChevronRight size={20} color={theme.colors.textMuted} strokeWidth={2} />
              </View>
            </PressableScale>
            {isAdmin ? (
              <PressableScale
                pressedScale={0.99}
                onPress={() => tabNav?.navigate('Settings', { screen: 'AdminHiddenChallenges' })}
                accessibilityRole="button"
                accessibilityLabel={copy.home.openAdminHiddenChallenges}>
                <View style={styles.row}>
                  <IconBubble icon={Shield} size="sm" tone="primary" />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppText variant="body" style={{ fontWeight: '600' }}>
                      {copy.home.openAdminHiddenChallenges}
                    </AppText>
                    <AppText variant="caption" color="muted">
                      {copy.home.adminHiddenChallengesCardSub}
                    </AppText>
                  </View>
                  <ChevronRight size={20} color={theme.colors.textMuted} strokeWidth={2} />
                </View>
              </PressableScale>
            ) : null}
          </SurfaceCard>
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
});

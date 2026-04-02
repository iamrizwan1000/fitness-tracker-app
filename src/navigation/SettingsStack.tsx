import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Platform } from 'react-native';
import { copy } from '../config/copy';
import { AdminHiddenChallengesScreen, BlockedUsersScreen } from '../screens/engagement';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { ThemeShowcaseScreen } from '../screens/ThemeShowcaseScreen';
import { useTheme } from '../theme';
import type { SettingsStackParamList } from './types';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStackNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="SettingsMain"
      screenOptions={{
        freezeOnBlur: true,
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          color: theme.colors.textPrimary,
          fontWeight: '600',
        },
        headerLargeTitle: false,
        headerShadowVisible: Platform.OS === 'ios',
        contentStyle: { backgroundColor: theme.colors.background },
      }}>
      <Stack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{ title: copy.nav.settingsTitle }}
      />
      <Stack.Screen
        name="BlockedUsers"
        component={BlockedUsersScreen}
        options={{
          title: copy.nav.blockedUsersTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="AdminHiddenChallenges"
        component={AdminHiddenChallengesScreen}
        options={{
          title: copy.nav.adminHiddenChallengesTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="ThemeShowcase"
        component={ThemeShowcaseScreen}
        options={{
          title: copy.home.themeTools,
          headerBackTitle: copy.common.back,
        }}
      />
    </Stack.Navigator>
  );
}

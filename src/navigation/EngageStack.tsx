import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Platform } from 'react-native';
import { copy } from '../config/copy';
import {
  ChallengeDetailScreen,
  ChallengesListScreen,
  CreateChallengeScreen,
  WeeklyRecapScreen,
} from '../screens/engagement';
import { EngageHomeScreen } from '../screens/engage/EngageHomeScreen';
import { useTheme } from '../theme';
import type { EngageStackParamList } from './types';

const Stack = createNativeStackNavigator<EngageStackParamList>();

export function EngageStackNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="EngageHome"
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
        name="EngageHome"
        component={EngageHomeScreen}
        options={{ title: copy.nav.engageHomeTitle }}
      />
      <Stack.Screen
        name="WeeklyRecap"
        component={WeeklyRecapScreen}
        options={{
          title: copy.nav.weeklyRecapTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="Challenges"
        component={ChallengesListScreen}
        options={{
          title: copy.nav.challengesTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="CreateChallenge"
        component={CreateChallengeScreen}
        options={{
          title: copy.nav.createChallengeTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="ChallengeDetail"
        component={ChallengeDetailScreen}
        options={{
          title: copy.nav.challengeDetailTitle,
          headerBackTitle: copy.common.back,
        }}
      />
    </Stack.Navigator>
  );
}

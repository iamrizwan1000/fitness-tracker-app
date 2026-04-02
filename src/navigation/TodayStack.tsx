import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Platform } from 'react-native';
import { copy } from '../config/copy';
import { DailyCheckinScreen } from '../screens/daily/DailyCheckinScreen';
import { FocusLogScreen } from '../screens/daily/FocusLogScreen';
import { HabitLogScreen } from '../screens/daily/HabitLogScreen';
import { WorkoutLogScreen } from '../screens/daily/WorkoutLogScreen';
import { HomePlaceholderScreen } from '../screens/HomePlaceholderScreen';
import { useTheme } from '../theme';
import type { TodayStackParamList } from './types';

const Stack = createNativeStackNavigator<TodayStackParamList>();

export function TodayStackNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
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
        name="Home"
        options={{ title: copy.nav.homeTitle }}
        component={HomePlaceholderScreen}
      />
      <Stack.Screen
        name="DailyCheckin"
        component={DailyCheckinScreen}
        options={{
          title: copy.dailyLoop.checkinTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="WorkoutLog"
        component={WorkoutLogScreen}
        options={{
          title: copy.dailyLoop.workoutLogTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="HabitLog"
        component={HabitLogScreen}
        options={{
          title: copy.dailyLoop.habitLogTitle,
          headerBackTitle: copy.common.back,
        }}
      />
      <Stack.Screen
        name="FocusLog"
        component={FocusLogScreen}
        options={{
          title: copy.dailyLoop.focusLogTitle,
          headerBackTitle: copy.common.back,
        }}
      />
    </Stack.Navigator>
  );
}

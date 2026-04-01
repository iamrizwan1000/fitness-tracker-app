import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Platform } from 'react-native';
import { copy } from '../config/copy';
import { HomePlaceholderScreen } from '../screens/HomePlaceholderScreen';
import { useTheme } from '../theme';
import type { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

type MainStackNavigatorProps = {
  onReplayWelcome: () => void;
};

export function MainStackNavigator({ onReplayWelcome }: MainStackNavigatorProps) {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          color: theme.colors.textPrimary,
          fontWeight: '600',
        },
        headerLargeTitleStyle: {
          color: theme.colors.textPrimary,
          fontWeight: '700',
        },
        headerLargeTitle: Platform.OS === 'ios',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}>
      <Stack.Screen
        name="Home"
        options={{
          title: copy.nav.homeTitle,
          headerLargeTitle: Platform.OS === 'ios',
        }}>
        {() => <HomePlaceholderScreen onResetWelcome={onReplayWelcome} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

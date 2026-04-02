import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Home, Settings, Sparkles } from 'lucide-react-native';
import { copy } from '../config/copy';
import { useTheme } from '../theme';
import { EngageStackNavigator } from './EngageStack';
import type { MainTabParamList } from './types';
import { SettingsStackNavigator } from './SettingsStack';
import { TodayStackNavigator } from './TodayStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabsNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarHideOnKeyboard: true,
      }}>
      <Tab.Screen
        name="Today"
        component={TodayStackNavigator}
        options={{
          tabBarLabel: copy.nav.tabToday,
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tab.Screen
        name="Engage"
        component={EngageStackNavigator}
        options={{
          tabBarLabel: copy.nav.tabEngage,
          tabBarIcon: ({ color, size }) => <Sparkles size={size} color={color} strokeWidth={2.2} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStackNavigator}
        options={{
          tabBarLabel: copy.nav.tabSettings,
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} strokeWidth={2.2} />,
        }}
      />
    </Tab.Navigator>
  );
}

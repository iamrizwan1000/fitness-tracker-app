import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';

/** Soft blobs behind auth content — no extra dependencies. */
export function AuthAmbient() {
  const theme = useTheme();
  const topOpacity = theme.isDark ? 0.2 : 0.55;
  const bottomOpacity = theme.isDark ? 0.14 : 0.4;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={[
          styles.orb,
          {
            top: -70,
            right: -30,
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: theme.colors.primaryMuted,
            opacity: topOpacity,
          },
        ]}
      />
      <View
        style={[
          styles.orb,
          {
            bottom: '12%',
            left: -70,
            width: 240,
            height: 240,
            borderRadius: 120,
            backgroundColor: theme.colors.accentMuted,
            opacity: bottomOpacity,
          },
        ]}
      />
      <View
        style={[
          styles.orb,
          {
            top: '38%',
            right: -50,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: theme.colors.successMuted,
            opacity: theme.isDark ? 0.08 : 0.35,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
  },
});

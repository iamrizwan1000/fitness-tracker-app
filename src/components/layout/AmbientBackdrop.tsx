import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';

export type AmbientBackdropVariant = 'home' | 'subtle';

type AmbientBackdropProps = {
  /** `home` — four blobs (dashboard). `subtle` — two blobs (log / secondary screens). */
  variant?: AmbientBackdropVariant;
};

/** Soft gradient-style blobs behind scroll content. */
export function AmbientBackdrop({ variant = 'subtle' }: AmbientBackdropProps) {
  const theme = useTheme();

  if (variant === 'home') {
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View
          style={[
            styles.blob,
            {
              top: -72,
              right: -56,
              width: 240,
              height: 240,
              borderRadius: 120,
              backgroundColor: theme.colors.primaryMuted,
              opacity: theme.isDark ? 0.35 : 0.55,
            },
          ]}
        />
        <View
          style={[
            styles.blob,
            {
              top: 140,
              left: -72,
              width: 200,
              height: 200,
              borderRadius: 100,
              backgroundColor: theme.colors.accentMuted,
              opacity: theme.isDark ? 0.28 : 0.5,
            },
          ]}
        />
        <View
          style={[
            styles.blob,
            {
              top: 380,
              right: -40,
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: theme.colors.secondaryMuted,
              opacity: theme.isDark ? 0.22 : 0.65,
            },
          ]}
        />
        <View
          style={[
            styles.blob,
            {
              bottom: 120,
              left: -20,
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: theme.colors.successMuted,
              opacity: theme.isDark ? 0.2 : 0.45,
            },
          ]}
        />
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={[
          styles.blob,
          {
            top: -60,
            right: -48,
            width: 220,
            height: 220,
            borderRadius: 110,
            backgroundColor: theme.colors.primaryMuted,
            opacity: theme.isDark ? 0.28 : 0.48,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            top: 180,
            left: -64,
            width: 180,
            height: 180,
            borderRadius: 90,
            backgroundColor: theme.colors.accentMuted,
            opacity: theme.isDark ? 0.22 : 0.42,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: { position: 'absolute' },
});

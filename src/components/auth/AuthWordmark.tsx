import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';

export function AuthWordmark() {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { marginBottom: theme.spacing.xl }]}>
      <Text
        accessibilityRole="text"
        style={[
          styles.badge,
          {
            color: theme.colors.textMuted,
            marginBottom: theme.spacing.sm,
          },
        ]}>
        {copy.brand.badge}
      </Text>
      <View style={styles.row}>
        <Text
          style={[
            styles.word,
            {
              color: theme.colors.primary,
            },
          ]}>
          {copy.brand.wordmarkFirst}
        </Text>
        <Text
          style={[
            styles.word,
            {
              color: theme.colors.accent,
            },
          ]}>
          {copy.brand.wordmarkSecond}
        </Text>
      </View>
      <AppText variant="caption" color="muted" style={styles.tagline}>
        {copy.brand.tagline}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  word: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  tagline: {
    marginTop: 10,
    textAlign: 'center',
    maxWidth: 280,
  },
});

import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { PressableScale } from '../interaction';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type QuickPickChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  /** Override minimum width (default 52). */
  minWidth?: number;
  /** Merged into the chip container (e.g. maxWidth for dense grids). */
  containerStyle?: ViewStyle;
};

/** Tappable preset pill — workouts, habits, focus minutes, etc. */
export function QuickPickChip({
  label,
  selected,
  onPress,
  accessibilityLabel,
  minWidth = 52,
  containerStyle,
}: QuickPickChipProps) {
  const theme = useTheme();
  return (
    <PressableScale
      pressedScale={0.94}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      style={styles.pressableWrap}>
      <View
        style={[
          styles.chip,
          {
            minWidth,
            borderColor: selected ? theme.colors.primary : theme.colors.borderStrong,
            backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.surfaceElevated,
            borderRadius: theme.radii.full,
          },
          containerStyle,
        ]}>
        <AppText
          variant="bodySmall"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={{
            fontWeight: '700',
            color: selected ? theme.colors.primary : theme.colors.textSecondary,
            textAlign: 'center',
          }}>
          {label}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pressableWrap: {
    maxWidth: '100%',
    alignSelf: 'flex-start',
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { FormField } from './FormField';

export type SwitchFieldProps = {
  value: boolean;
  onValueChange: (next: boolean) => void;
  /** Main label (left of the switch) */
  label: string;
  /** Secondary line under the label */
  description?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

export function SwitchField({
  value,
  onValueChange,
  label,
  description,
  hint,
  error,
  disabled,
}: SwitchFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  const trackColor = {
    false: theme.colors.switchTrackOff,
    true: theme.colors.switchTrackOn,
  };

  return (
    <FormField hint={hint} error={error}>
      <View
        style={[
          styles.row,
          {
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
            paddingHorizontal: theme.spacing.sm,
            marginHorizontal: -theme.spacing.sm,
            borderRadius: theme.radii.md,
            borderWidth: focused ? theme.focusRingWidth : 0,
            borderColor: focused ? theme.colors.inputBorderFocused : 'transparent',
            backgroundColor: focused ? theme.colors.secondaryMuted : 'transparent',
          },
        ]}>
        <View style={styles.copy}>
          <AppText variant="body" color={disabled ? 'muted' : 'primary'}>
            {label}
          </AppText>
          {description != null && description !== '' ? (
            <AppText variant="caption" color="muted">
              {description}
            </AppText>
          ) : null}
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          trackColor={trackColor}
          thumbColor={theme.colors.switchThumb}
          ios_backgroundColor={theme.colors.switchTrackOff}
          accessibilityLabel={label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
    </FormField>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  copy: {
    flex: 1,
    gap: 4,
  },
});

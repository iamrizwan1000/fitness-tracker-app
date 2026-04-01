import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { FormField } from './FormField';

export type CheckboxProps = {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  /** Label shown to the right of the box */
  label?: string;
  /** Optional label above the row (uses FormField) */
  legend?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  legend,
  hint,
  error,
  disabled,
}: CheckboxProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  const onPress = useCallback(() => {
    if (!disabled) {
      onCheckedChange(!checked);
    }
  }, [checked, disabled, onCheckedChange]);

  const boxStyle = useMemo(
    () => ({
      width: 22,
      height: 22,
      borderRadius: theme.radii.sm,
      borderWidth: focused ? theme.focusRingWidth : StyleSheet.hairlineWidth * 2,
      borderColor: error
        ? theme.colors.danger
        : checked
          ? theme.colors.checkboxRadioSelected
          : theme.colors.checkboxRadioBorder,
      backgroundColor: checked
        ? theme.colors.checkboxRadioSelected
        : theme.colors.inputBackground,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      shadowColor: focused && !error ? theme.colors.focusRing : undefined,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: focused && !error ? 0.35 : 0,
      shadowRadius: focused && !error ? 3 : 0,
    }),
    [checked, error, focused, theme],
  );

  const row = (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityLabel={label ?? legend}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={styles.pressable}>
      <View style={[styles.box, boxStyle]}>
        {checked ? (
          <AppText style={{ color: theme.colors.onPrimary, fontSize: 14, fontWeight: '700' }}>
            ✓
          </AppText>
        ) : null}
      </View>
      {label != null && label !== '' ? (
        <AppText
          variant="body"
          color={disabled ? 'muted' : 'primary'}
          style={styles.labelText}>
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );

  return (
    <FormField label={legend} hint={hint} error={error}>
      {row}
    </FormField>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  box: {},
  labelText: { flex: 1 },
});

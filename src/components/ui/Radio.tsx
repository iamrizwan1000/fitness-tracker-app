import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { FormField } from './FormField';

type RadioGroupContextValue = {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
};

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export type RadioGroupProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Optional title above options */
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
};

export function RadioGroup({
  value,
  onChange,
  disabled,
  label,
  hint,
  error,
  required,
  children,
}: RadioGroupProps) {
  const theme = useTheme();
  const ctx = useMemo(
    () => ({ value, onChange, disabled }),
    [value, onChange, disabled],
  );

  return (
    <FormField label={label} hint={hint} error={error} required={required}>
      <RadioGroupContext.Provider value={ctx}>
        <View style={[styles.group, { gap: theme.spacing.sm }]}>{children}</View>
      </RadioGroupContext.Provider>
    </FormField>
  );
}

export type RadioOptionProps = {
  value: string;
  label: string;
};

export function RadioOption({ value: optionValue, label }: RadioOptionProps) {
  const theme = useTheme();
  const ctx = useContext(RadioGroupContext);
  const [focused, setFocused] = useState(false);

  if (!ctx) {
    throw new Error('RadioOption must be used inside RadioGroup');
  }

  const selected = ctx.value === optionValue;
  const disabled = ctx.disabled;

  const onPress = useCallback(() => {
    if (!disabled) {
      ctx.onChange(optionValue);
    }
  }, [ctx, disabled, optionValue]);

  const outerStyle = useMemo(
    () => ({
      width: 22,
      height: 22,
      borderRadius: theme.radii.full,
      borderWidth: focused ? theme.focusRingWidth : StyleSheet.hairlineWidth * 2,
      borderColor: selected
        ? theme.colors.checkboxRadioSelected
        : theme.colors.checkboxRadioBorder,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      backgroundColor: theme.colors.inputBackground,
      shadowColor: focused ? theme.colors.focusRing : undefined,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: focused ? 0.35 : 0,
      shadowRadius: focused ? 3 : 0,
    }),
    [focused, selected, theme],
  );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={styles.row}>
      <View style={[styles.outer, outerStyle]}>
        {selected ? (
          <View
            style={[
              styles.inner,
              {
                width: 10,
                height: 10,
                borderRadius: theme.radii.full,
                backgroundColor: theme.colors.checkboxRadioSelected,
              },
            ]}
          />
        ) : null}
      </View>
      <AppText variant="body" color={disabled ? 'muted' : 'primary'} style={styles.optionLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  outer: {},
  inner: {},
  optionLabel: { flex: 1 },
});

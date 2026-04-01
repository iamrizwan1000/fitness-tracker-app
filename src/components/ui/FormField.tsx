import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type FormFieldProps = ViewProps & {
  label?: string;
  /** Secondary line under label */
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
};

export function FormField({
  label,
  hint,
  error,
  required,
  children,
  style,
  ...rest
}: FormFieldProps) {
  const theme = useTheme();

  return (
    <View style={[styles.root, { gap: theme.spacing.xs }, style]} {...rest}>
      {label != null && label !== '' && (
        <View style={styles.labelRow}>
          <AppText variant="label" color="secondary">
            {label}
            {required ? (
              <AppText variant="label" color="danger">
                {' *'}
              </AppText>
            ) : null}
          </AppText>
        </View>
      )}
      {hint != null && hint !== '' && (
        <AppText variant="caption" color="muted">
          {hint}
        </AppText>
      )}
      {children}
      {error != null && error !== '' && (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {},
  labelRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});

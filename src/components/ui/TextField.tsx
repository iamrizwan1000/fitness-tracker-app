import React, { forwardRef, useCallback, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { FormField } from './FormField';
import { getInputChromeStyle, inputTypography, type InputVariant } from './inputChrome';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  containerStyle?: StyleProp<TextStyle>;
  /** Default from `theme.layout.defaultInputVariant` — `filled` feels modern & wellness. */
  inputVariant?: InputVariant;
};

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  {
    label,
    hint,
    error,
    required,
    editable = true,
    containerStyle,
    inputVariant: inputVariantProp,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const inputVariant = inputVariantProp ?? theme.layout.defaultInputVariant;

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    e => {
      setFocused(true);
      onFocus?.(e);
    },
    [onFocus],
  );

  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    e => {
      setFocused(false);
      onBlur?.(e);
    },
    [onBlur],
  );

  return (
    <FormField label={label} hint={hint} error={error} required={required}>
      <TextInput
        ref={ref}
        editable={editable}
        placeholderTextColor={theme.colors.inputPlaceholder}
        onFocus={handleFocus}
        onBlur={handleBlur}
        accessibilityLabel={label ?? rest.accessibilityLabel}
        style={[
          styles.input,
          getInputChromeStyle({ theme, variant: inputVariant, focused, error: !!error }),
          {
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            ...inputTypography(theme),
          },
          containerStyle,
        ]}
        {...rest}
      />
    </FormField>
  );
});

const styles = StyleSheet.create({
  input: {
    textAlignVertical: 'center',
  },
});

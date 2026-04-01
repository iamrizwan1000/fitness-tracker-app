import React, { forwardRef, useCallback, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '../../theme';
import { FormField } from './FormField';
import { getInputChromeStyle, inputTypography, type InputVariant } from './inputChrome';

const DEFAULT_MIN_ROWS = 4;
const LINE_HEIGHT = 22;

export type TextAreaProps = Omit<TextInputProps, 'style' | 'multiline'> & {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  minRows?: number;
  inputStyle?: TextInputProps['style'];
  inputVariant?: InputVariant;
};

export const TextArea = forwardRef<TextInput, TextAreaProps>(function TextArea(
  {
    label,
    hint,
    error,
    required,
    minRows = DEFAULT_MIN_ROWS,
    inputStyle,
    inputVariant: inputVariantProp,
    editable = true,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const inputVariant = inputVariantProp ?? theme.layout.defaultInputVariant;
  const minHeight = minRows * LINE_HEIGHT + theme.spacing.md * 2;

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
        multiline
        textAlignVertical="top"
        editable={editable}
        placeholderTextColor={theme.colors.inputPlaceholder}
        onFocus={handleFocus}
        onBlur={handleBlur}
        accessibilityLabel={label ?? rest.accessibilityLabel}
        style={[
          styles.input,
          getInputChromeStyle({
            theme,
            variant: inputVariant,
            focused,
            error: !!error,
            minHeight,
          }),
          {
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
            lineHeight: LINE_HEIGHT,
            ...inputTypography(theme),
          },
          inputStyle,
        ]}
        {...rest}
      />
    </FormField>
  );
});

const styles = StyleSheet.create({
  input: {},
});

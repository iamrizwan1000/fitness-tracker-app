import React, { forwardRef } from 'react';
import type { TextInput } from 'react-native';
import { TextField, type TextFieldProps } from './TextField';

export type SecureTextFieldProps = Omit<TextFieldProps, 'secureTextEntry'>;

export const SecureTextField = forwardRef<TextInput, SecureTextFieldProps>(
  function SecureTextField(props, ref) {
    return <TextField ref={ref} secureTextEntry textContentType="password" {...props} />;
  },
);

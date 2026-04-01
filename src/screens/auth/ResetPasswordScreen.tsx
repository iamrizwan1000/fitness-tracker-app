import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import * as authApi from '../../api/authApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { AuthScreenShell } from '../../components/auth';
import { AppText, Button, Heading, SecureTextField, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const initialEmail = route.params?.email ?? '';
  const [token, setToken] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const onSubmit = useCallback(async () => {
    setError(null);
    setFieldErrors({});
    if (password !== confirm) {
      setError(copy.errors.passwordMismatch);
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({
        token: token.trim(),
        email: email.trim(),
        password,
      });
      setDone(true);
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setFieldErrors(getFieldErrors(e.details));
      } else {
        setError(copy.errors.requestFailed);
      }
    } finally {
      setLoading(false);
    }
  }, [token, email, password, confirm]);

  return (
    <AuthScreenShell showBack navigation={navigation}>
      <Heading level="h3" style={styles.centerTitle}>
        {done ? copy.auth.reset.titleDone : copy.auth.reset.titleForm}
      </Heading>
      {done ? (
        <>
          <AppText variant="bodySmall" color="secondary" style={styles.centerBlurb}>
            {copy.auth.reset.subtitleDone}
          </AppText>
          <Button fullWidth onPress={() => navigation.navigate('Login')}>
            {copy.auth.reset.logIn}
          </Button>
        </>
      ) : (
        <>
          <AppText variant="bodySmall" color="secondary" style={styles.centerBlurb}>
            {copy.auth.reset.subtitleForm}
          </AppText>
          <TextField
            label={copy.labels.resetToken}
            value={token}
            onChangeText={setToken}
            autoCapitalize="none"
            autoCorrect={false}
            error={fieldErrors.token}
          />
          <TextField
            label={copy.labels.email}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={fieldErrors.email}
          />
          <SecureTextField
            label={copy.labels.newPassword}
            value={password}
            onChangeText={setPassword}
            error={fieldErrors.password}
          />
          <SecureTextField
            label={copy.labels.confirmNewPassword}
            value={confirm}
            onChangeText={setConfirm}
          />
          {error ? (
            <AppText variant="caption" color="danger" style={styles.centerText}>
              {error}
            </AppText>
          ) : null}
          <Button fullWidth loading={loading} onPress={onSubmit}>
            {copy.auth.reset.submit}
          </Button>
        </>
      )}
      <Pressable
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="link"
        style={styles.centerPress}>
        <AppText variant="bodySmall" color="accent">
          {copy.auth.reset.backToLogin}
        </AppText>
      </Pressable>
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  centerTitle: {
    textAlign: 'center',
    marginBottom: 4,
  },
  centerBlurb: {
    textAlign: 'center',
    marginBottom: 8,
  },
  centerText: {
    textAlign: 'center',
  },
  centerPress: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
});

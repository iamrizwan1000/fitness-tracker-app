import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import * as authApi from '../../api/authApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { AuthScreenShell } from '../../components/auth';
import { AppText, Button, Heading, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const onSubmit = useCallback(async () => {
    setError(null);
    setFieldErrors({});
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: email.trim() });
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
  }, [email]);

  return (
    <AuthScreenShell showBack navigation={navigation}>
      <Heading level="h3" style={styles.centerTitle}>
        {done ? copy.auth.forgot.titleDone : copy.auth.forgot.titleInProgress}
      </Heading>
      {done ? (
        <>
          <AppText variant="bodySmall" color="secondary" style={styles.centerBlurb}>
            {copy.auth.forgot.blurbDone}
          </AppText>
          <Button
            variant="outline"
            fullWidth
            onPress={() => navigation.navigate('ResetPassword', { email: email.trim() })}>
            {copy.auth.forgot.enterResetCode}
          </Button>
        </>
      ) : (
        <>
          <AppText variant="bodySmall" color="secondary" style={styles.centerBlurb}>
            {copy.auth.forgot.blurbRequest}
          </AppText>
          <TextField
            label={copy.labels.email}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={fieldErrors.email}
          />
          {error ? (
            <AppText variant="caption" color="danger" style={styles.centerText}>
              {error}
            </AppText>
          ) : null}
          <Button fullWidth loading={loading} onPress={onSubmit}>
            {copy.auth.forgot.submit}
          </Button>
        </>
      )}
      <Pressable
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="link"
        style={styles.centerPress}>
        <AppText variant="bodySmall" color="accent">
          {copy.auth.forgot.backToLogin}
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

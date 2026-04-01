import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import * as authApi from '../../api/authApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { AuthScreenShell } from '../../components/auth';
import { AppText, Button, Heading, SecureTextField, TextField } from '../../components/ui';
import { getDeviceTimezone } from '../../lib/deviceTimezone';
import { copy } from '../../config/copy';
import type { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const { signIn } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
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
      const data = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
        timezone: getDeviceTimezone(),
      });
      await signIn(data.token, data.user);
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setFieldErrors(getFieldErrors(e.details));
      } else {
        setError(copy.errors.connection);
      }
    } finally {
      setLoading(false);
    }
  }, [name, email, password, confirm, signIn]);

  return (
    <AuthScreenShell showBack navigation={navigation}>
      <Heading level="h3" style={styles.centerTitle}>
        {copy.auth.register.title}
      </Heading>
      <AppText variant="bodySmall" color="secondary" style={styles.centerBlurb}>
        {copy.auth.register.subtitle}
      </AppText>
      <TextField
        label={copy.labels.name}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        error={fieldErrors.name}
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
        label={copy.labels.password}
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
      />
      <SecureTextField
        label={copy.labels.confirmPassword}
        value={confirm}
        onChangeText={setConfirm}
      />
      {error ? (
        <AppText variant="caption" color="danger" style={styles.centerText}>
          {error}
        </AppText>
      ) : null}
      <Button fullWidth loading={loading} onPress={onSubmit}>
        {copy.auth.register.submit}
      </Button>
      <View style={[styles.footerRow, { gap: theme.spacing.xs }]}>
        <AppText variant="bodySmall" color="secondary">
          {copy.auth.register.alreadyRegistered}
        </AppText>
        <Pressable onPress={() => navigation.navigate('Login')} accessibilityRole="link">
          <AppText variant="bodySmall" color="accent">
            {copy.auth.register.logIn}
          </AppText>
        </Pressable>
      </View>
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
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});

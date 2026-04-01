import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import * as authApi from '../../api/authApi';
import { ApiError, getFieldErrors } from '../../api/types';
import { AuthScreenShell } from '../../components/auth';
import { AppText, Button, Heading, SecureTextField, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import type { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const theme = useTheme();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const onSubmit = useCallback(async () => {
    setError(null);
    setFieldErrors({});
    setLoading(true);
    if (__DEV__) {
      console.log('[Login] submit', Platform.OS, { email: email.trim() });
    }
    try {
      const data = await authApi.login({ email: email.trim(), password });
      if (__DEV__) {
        console.log('[Login] success', { userId: data.user.id });
      }
      await signIn(data.token, data.user);
    } catch (e) {
      if (__DEV__) {
        if (e instanceof ApiError) {
          console.warn('[Login] ApiError', e.code, e.message, e.details);
        } else if (e instanceof Error) {
          console.warn('[Login] Error', e.name, e.message, e.stack);
        } else {
          console.warn('[Login] unknown', e);
        }
      }
      if (e instanceof ApiError) {
        setError(e.message);
        setFieldErrors(getFieldErrors(e.details));
      } else {
        setError(copy.errors.connection);
      }
    } finally {
      setLoading(false);
    }
  }, [email, password, signIn]);

  return (
    <AuthScreenShell>
      <Heading level="h3" style={styles.centerTitle}>
        {copy.auth.login.title}
      </Heading>
      <AppText variant="bodySmall" color="secondary" style={styles.centerBlurb}>
        {copy.auth.login.subtitle}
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
      <SecureTextField
        label={copy.labels.password}
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
      />
      {error ? (
        <AppText variant="caption" color="danger" style={styles.centerText}>
          {error}
        </AppText>
      ) : null}
      <Button fullWidth loading={loading} onPress={onSubmit}>
        {copy.auth.login.submit}
      </Button>
      <Pressable
        onPress={() => navigation.navigate('ForgotPassword')}
        accessibilityRole="link"
        style={styles.centerPress}>
        <AppText variant="bodySmall" color="accent">
          {copy.auth.login.forgotPassword}
        </AppText>
      </Pressable>
      <View style={[styles.footerRow, { gap: theme.spacing.xs }]}>
        <AppText variant="bodySmall" color="secondary">
          {copy.auth.login.noAccount}
        </AppText>
        <Pressable onPress={() => navigation.navigate('Register')} accessibilityRole="link">
          <AppText variant="bodySmall" color="accent">
            {copy.auth.login.createOne}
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
  centerPress: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});

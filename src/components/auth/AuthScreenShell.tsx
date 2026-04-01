import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { copy } from '../../config/copy';
import type { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';
import { ScreenContent, SurfaceCard } from '../layout';
import { AppText } from '../ui/AppText';
import { AuthAmbient } from './AuthAmbient';
import { AuthWordmark } from './AuthWordmark';

export type AuthShellNavigation = NativeStackNavigationProp<
  AuthStackParamList,
  keyof AuthStackParamList
>;

type Props = {
  children: React.ReactNode;
  /** Show “Back” for Register / Forgot / Reset when header is hidden. */
  showBack?: boolean;
  navigation?: AuthShellNavigation;
};

export function AuthScreenShell({ children, showBack, navigation }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <AuthAmbient />
      <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollInner,
              {
                paddingTop: theme.spacing.md,
                paddingBottom: theme.spacing.xxxl,
              },
            ]}>
            <ScreenContent style={{ gap: theme.spacing.lg }}>
              {showBack && navigation ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={copy.common.goBackA11y}
                  hitSlop={12}
                  onPress={() => navigation.goBack()}
                  style={({ pressed }) => [
                    styles.backRow,
                    { opacity: pressed ? 0.65 : 1 },
                  ]}>
                  <AppText variant="bodySmall" color="accent" style={styles.backChevron}>
                    {copy.common.backChevron}
                  </AppText>
                  <AppText variant="bodySmall" color="secondary">
                    {copy.common.back}
                  </AppText>
                </Pressable>
              ) : null}
              <AuthWordmark />
              <SurfaceCard variant="elevated" style={{ gap: theme.spacing.lg }}>
                {children}
              </SurfaceCard>
            </ScreenContent>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollInner: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: 4,
  },
  backChevron: {
    fontSize: 22,
    lineHeight: 22,
    marginRight: 2,
  },
});

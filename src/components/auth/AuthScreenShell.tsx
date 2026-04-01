import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { copy } from '../../config/copy';
import type { AuthStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';
import { PressableScale } from '../interaction';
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
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={copy.common.goBackA11y}
                  hitSlop={12}
                  onPress={() => navigation.goBack()}
                  style={styles.backRow}
                  pressedScale={0.97}>
                  <AppText variant="bodySmall" color="accent" style={styles.backChevron}>
                    {copy.common.backChevron}
                  </AppText>
                  <AppText variant="bodySmall" color="secondary">
                    {copy.common.back}
                  </AppText>
                </PressableScale>
              ) : null}
              <Animated.View entering={FadeIn.duration(280)}>
                <AuthWordmark />
              </Animated.View>
              <Animated.View entering={FadeInDown.duration(420).delay(90)}>
                <SurfaceCard variant="elevated" style={{ gap: theme.spacing.lg }}>
                  {children}
                </SurfaceCard>
              </Animated.View>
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

import { BlurView } from '@react-native-community/blur';
import LottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContent } from '../../components/layout';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import { AppText, Button, Heading } from '../../components/ui';
import { WELCOME_SLIDES, type WelcomeSlide } from './welcomeSlides';
import { getWelcomeLottieSource } from './welcomeLottie';

export type WelcomeScreenProps = {
  onComplete: () => void;
};

const LOTTIE_SIZE = 220;

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<WelcomeSlide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === WELCOME_SLIDES.length - 1;
  const contentFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    contentFade.setValue(0.92);
    Animated.spring(contentFade, {
      toValue: 1,
      friction: 7,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [index, contentFade]);

  const onScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      const next = Math.round(x / width);
      setIndex(Math.min(Math.max(next, 0), WELCOME_SLIDES.length - 1));
    },
    [width],
  );

  const goNext = useCallback(() => {
    if (isLast) {
      onComplete();
      return;
    }
    const next = index + 1;
    listRef.current?.scrollToOffset({
      offset: next * width,
      animated: true,
    });
    setIndex(next);
  }, [index, isLast, onComplete, width]);

  const activeId = WELCOME_SLIDES[index]?.id;

  const renderSlide = useCallback(
    ({ item }: ListRenderItemInfo<WelcomeSlide>) => {
      const isActive = item.id === activeId;
      const inner = (
        <>
          <View
            style={[
              styles.visualWrap,
              {
                backgroundColor: theme.colors.primaryMuted,
                borderRadius: theme.radii.xl,
              },
            ]}>
            <LottieView
              source={getWelcomeLottieSource(item.id)}
              autoPlay={isActive}
              loop
              style={styles.lottie}
              resizeMode="contain"
            />
          </View>
          <View style={[styles.copy, { paddingHorizontal: theme.layout.paddingHorizontal }]}>
            <Heading level="h2" style={styles.title}>
              {item.title}
            </Heading>
            <AppText variant="body" color="secondary" style={styles.body}>
              {item.body}
            </AppText>
          </View>
        </>
      );

      return (
        <View style={[styles.slide, { width }]}>
          {isActive ? (
            <Animated.View style={[styles.slideInner, { opacity: contentFade }]}>{inner}</Animated.View>
          ) : (
            <View style={styles.slideInner}>{inner}</View>
          )}
        </View>
      );
    },
    [activeId, contentFade, theme, width],
  );

  const pillRadius = theme.radii.full;
  const footerBottomPad = Math.max(insets.bottom, theme.spacing.sm);

  return (
    <SafeAreaView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      edges={['top', 'left', 'right']}>
      <View style={styles.decorTop}>
        <View
          style={[
            styles.blob,
            {
              backgroundColor: theme.colors.primaryMuted,
              opacity: theme.isDark ? 0.35 : 0.55,
            },
          ]}
        />
      </View>

      <FlatList
        ref={listRef}
        data={WELCOME_SLIDES}
        extraData={index}
        keyExtractor={s => s.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
      />

      <View
        style={[
          styles.footerChrome,
          {
            borderTopColor: theme.colors.border,
            paddingBottom: footerBottomPad,
          },
        ]}>
        {Platform.OS === 'ios' ? (
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType={theme.isDark ? 'materialDark' : 'materialLight'}
            blurAmount={18}
            reducedTransparencyFallbackColor={theme.colors.surfaceElevated}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: theme.isDark
                  ? 'rgba(28, 28, 26, 0.94)'
                  : 'rgba(248, 246, 242, 0.97)',
              },
            ]}
          />
        )}

        <ScreenContent style={{ paddingTop: theme.spacing.md }}>
          <AppText
            variant="bodySmall"
            color="secondary"
            style={[styles.stepLabel, { marginBottom: theme.spacing.xs }]}>
            {copy.welcome.stepOf(index + 1, WELCOME_SLIDES.length)}
          </AppText>

          <View
            style={[
              styles.dots,
              {
                gap: theme.spacing.sm,
                marginBottom: theme.spacing.md,
              },
            ]}>
            {WELCOME_SLIDES.map((s, i) => (
              <View
                key={s.id}
                style={[
                  styles.dot,
                  {
                    width: i === index ? 24 : 7,
                    backgroundColor:
                      i === index ? theme.colors.primary : theme.colors.borderStrong,
                    borderRadius: theme.radii.full,
                  },
                ]}
              />
            ))}
          </View>

          <Button
            variant="primary"
            fullWidth
            size="lg"
            onPress={goNext}
            style={{ borderRadius: pillRadius }}>
            {isLast ? copy.welcome.getStarted : copy.welcome.next}
          </Button>

          <Pressable
            onPress={onComplete}
            accessibilityRole="button"
            accessibilityLabel={copy.accessibility.skipWelcome}
            style={({ pressed }) => [
              styles.skipPill,
              {
                marginTop: theme.spacing.sm,
                paddingVertical: theme.spacing.sm,
                paddingHorizontal: theme.spacing.xl,
                borderRadius: pillRadius,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: theme.colors.borderStrong,
                backgroundColor: pressed ? theme.colors.secondaryMuted : theme.colors.surfaceElevated,
                opacity: pressed ? 0.92 : 1,
                alignSelf: 'center',
              },
            ]}>
            <AppText variant="bodySmall" color="secondary">
              {copy.welcome.skip}
            </AppText>
          </Pressable>
        </ScreenContent>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  decorTop: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  blob: {
    position: 'absolute',
    top: -120,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 8,
  },
  slideInner: {
    flex: 1,
    justifyContent: 'center',
  },
  visualWrap: {
    alignSelf: 'center',
    width: LOTTIE_SIZE + 32,
    height: LOTTIE_SIZE + 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    overflow: 'hidden',
  },
  lottie: {
    width: LOTTIE_SIZE,
    height: LOTTIE_SIZE,
  },
  copy: {
    gap: 12,
  },
  title: {
    textAlign: 'center',
  },
  body: {
    textAlign: 'center',
  },
  footerChrome: {
    position: 'relative',
    overflow: 'hidden',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  stepLabel: {
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    height: 7,
  },
  skipPill: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

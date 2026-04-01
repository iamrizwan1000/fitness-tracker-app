import LottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  type AnimatedStyle,
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableScale } from '../../components/interaction';
import { ScreenContent } from '../../components/layout';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import type { Theme } from '../../theme/types';
import { AppText, Button, Heading } from '../../components/ui';
import { getWelcomeLottieSource } from './welcomeLottie';
import { WELCOME_SLIDES, type WelcomeSlide } from './welcomeSlides';

export type WelcomeScreenProps = {
  onComplete: () => void;
};

const LOTTIE_BASE = 220;
const CTA_SPRING = { damping: 14, stiffness: 420, mass: 0.35 };

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<WelcomeSlide>);

/** Keep SharedValue in parent scope — passing SV into children breaks mapper input extraction on RN Worklets. */
function useWelcomeSlideParallaxStyle(
  scrollX: SharedValue<number>,
  width: number,
  slideIndex: number,
): AnimatedStyle<ViewStyle> {
  return useAnimatedStyle(() => {
    'worklet';
    const inputRange = [
      (slideIndex - 1) * width,
      slideIndex * width,
      (slideIndex + 1) * width,
    ];
    return {
      opacity: interpolate(scrollX.value, inputRange, [0.42, 1, 0.42], Extrapolation.CLAMP),
      transform: [
        {
          scale: interpolate(scrollX.value, inputRange, [0.88, 1, 0.88], Extrapolation.CLAMP),
        },
        {
          translateY: interpolate(scrollX.value, inputRange, [22, 0, 22], Extrapolation.CLAMP),
        },
      ],
    };
  });
}

function BreathingBlob({ fill, fillOpacity }: { fill: string; fillOpacity: number }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.06, { duration: 3200 }), withTiming(1, { duration: 3200 })),
      -1,
      true,
    );
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.blob,
        {
          backgroundColor: fill,
          opacity: fillOpacity,
        },
        animatedStyle,
      ]}
    />
  );
}

function AnimatedDot({
  active,
  activeColor,
  inactiveColor,
}: {
  active: boolean;
  activeColor: string;
  inactiveColor: string;
}) {
  const t = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    t.value = withSpring(active ? 1 : 0, { damping: 16, stiffness: 220 });
  }, [active, t]);

  const style = useAnimatedStyle(() => {
    'worklet';
    return {
      width: interpolate(t.value, [0, 1], [7, 26]),
      backgroundColor: interpolateColor(t.value, [0, 1], [inactiveColor, activeColor]),
    };
  });

  return <Animated.View style={[{ height: 7, borderRadius: 9999 }, style]} />;
}

function WelcomeSlidePage({
  item,
  index,
  slideParallaxStyle,
  width,
  lottieSize,
  visualBox,
  activeIndex,
  theme,
}: {
  item: WelcomeSlide;
  index: number;
  slideParallaxStyle: AnimatedStyle<ViewStyle>;
  width: number;
  lottieSize: number;
  visualBox: number;
  activeIndex: number;
  theme: Theme;
}) {
  const isActive = index === activeIndex;

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View style={[styles.slideInner, slideParallaxStyle]}>
        <PressableScale pressedScale={0.93} style={{ alignSelf: 'center' }}>
          <View
            style={[
              styles.visualWrap,
              {
                width: visualBox,
                height: visualBox,
                backgroundColor: theme.colors.primaryMuted,
                borderRadius: theme.radii.xl,
              },
            ]}>
            <LottieView
              source={getWelcomeLottieSource(item.id)}
              autoPlay={isActive}
              loop
              style={{ width: lottieSize, height: lottieSize }}
              resizeMode="contain"
            />
          </View>
        </PressableScale>
        <View style={[styles.copy, { paddingHorizontal: theme.layout.paddingHorizontal }]}>
          <Heading level="h2" style={styles.title}>
            {item.title}
          </Heading>
          <AppText variant="body" color="secondary" style={styles.body}>
            {item.body}
          </AppText>
        </View>
      </Animated.View>
    </View>
  );
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const lottieSize = Math.round(Math.min(LOTTIE_BASE, width * 0.58, height * 0.3));
  const visualBox = lottieSize + 32;
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<WelcomeSlide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === WELCOME_SLIDES.length - 1;
  const scrollX = useSharedValue(0);
  const ctaScale = useSharedValue(1);

  const slideParallax0 = useWelcomeSlideParallaxStyle(scrollX, width, 0);
  const slideParallax1 = useWelcomeSlideParallaxStyle(scrollX, width, 1);
  const slideParallax2 = useWelcomeSlideParallaxStyle(scrollX, width, 2);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: e => {
      'worklet';
      scrollX.value = e.contentOffset.x;
    },
  });

  const ctaAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: ctaScale.value }],
    };
  });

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

  const renderSlide = useCallback(
    ({ item, index: i }: ListRenderItemInfo<WelcomeSlide>) => {
      const slideParallaxStyle =
        i === 0 ? slideParallax0 : i === 1 ? slideParallax1 : slideParallax2;
      return (
        <WelcomeSlidePage
          item={item}
          index={i}
          slideParallaxStyle={slideParallaxStyle}
          width={width}
          lottieSize={lottieSize}
          visualBox={visualBox}
          activeIndex={index}
          theme={theme}
        />
      );
    },
    [index, lottieSize, slideParallax0, slideParallax1, slideParallax2, theme, visualBox, width],
  );

  const pillRadius = theme.radii.full;
  const listTopPad = insets.top + 40;
  const [floatingBarHeight, setFloatingBarHeight] = useState(0);
  const listBottomPad =
    floatingBarHeight > 0
      ? floatingBarHeight
      : theme.spacing.md +
        24 +
        theme.spacing.xs +
        28 +
        theme.spacing.md +
        48 +
        theme.spacing.md +
        52 +
        theme.spacing.sm +
        insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <View style={styles.decorTop} pointerEvents="none">
        <BreathingBlob
          fill={theme.colors.primaryMuted}
          fillOpacity={theme.isDark ? 0.38 : 0.55}
        />
      </View>

      <View style={styles.shell}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={copy.accessibility.skipWelcome}
          hitSlop={14}
          onPress={onComplete}
          pressedScale={0.92}
          style={[
            styles.skipFloating,
            {
              top: insets.top + 6,
              right: theme.layout.paddingHorizontal,
            },
          ]}>
          <AppText variant="bodySmall" color="accent" style={{ fontWeight: '600' }}>
            {copy.welcome.skip}
          </AppText>
        </PressableScale>

        <AnimatedFlatList
          ref={listRef}
          data={WELCOME_SLIDES}
          extraData={index}
          keyExtractor={s => s.id}
          renderItem={renderSlide}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces
          decelerationRate="fast"
          onMomentumScrollEnd={onScrollEnd}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          style={styles.scroll}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{
            paddingTop: listTopPad,
            paddingBottom: listBottomPad,
          }}
        />

        <View
          pointerEvents="box-none"
          style={styles.floatingBar}
          onLayout={e => setFloatingBarHeight(Math.ceil(e.nativeEvent.layout.height))}>
          <ScreenContent
            style={{
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.sm + insets.bottom,
            }}>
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
                <AnimatedDot
                  key={s.id}
                  active={i === index}
                  activeColor={theme.colors.primary}
                  inactiveColor={theme.colors.borderStrong}
                />
              ))}
            </View>

            {isLast ? (
              <AppText
                variant="bodySmall"
                color="muted"
                style={[styles.nextHint, { marginBottom: theme.spacing.md }]}>
                {copy.welcome.nextStepHint}
              </AppText>
            ) : (
              <View style={{ height: theme.spacing.md }} />
            )}

            <Animated.View style={[ctaAnimatedStyle, { width: '100%' }]}>
              <Button
                variant="primary"
                fullWidth
                size="lg"
                onPress={goNext}
                onPressIn={() => {
                  ctaScale.value = withSpring(0.97, CTA_SPRING);
                }}
                onPressOut={() => {
                  ctaScale.value = withSpring(1, CTA_SPRING);
                }}
                style={{ borderRadius: pillRadius }}>
                {isLast ? copy.welcome.getStarted : copy.welcome.next}
              </Button>
            </Animated.View>
          </ScreenContent>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  shell: { flex: 1, position: 'relative' },
  scroll: { flex: 1 },
  floatingBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 25,
  },
  skipFloating: {
    position: 'absolute',
    zIndex: 30,
    paddingVertical: 8,
    paddingLeft: 12,
  },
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
  },
  slideInner: {
    flex: 1,
    justifyContent: 'center',
  },
  visualWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    overflow: 'hidden',
  },
  nextHint: {
    textAlign: 'center',
    lineHeight: 20,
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
});

import LottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContent } from '../../components/layout';
import { easeStandard, motionDuration } from '../../lib/motion';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import { AppText, Button, Heading } from '../../components/ui';
import { WELCOME_SLIDES, type WelcomeSlide } from './welcomeSlides';
import { getWelcomeLottieSource } from './welcomeLottie';

export type WelcomeScreenProps = {
  onComplete: () => void;
};

const LOTTIE_BASE = 220;

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const lottieSize = Math.round(Math.min(LOTTIE_BASE, width * 0.58, height * 0.3));
  const visualBox = lottieSize + 32;
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<WelcomeSlide>>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === WELCOME_SLIDES.length - 1;
  const contentFade = useRef(new Animated.Value(1)).current;
  const welcomeFadeRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    contentFade.setValue(0.94);
    welcomeFadeRef.current?.stop();
    const anim = Animated.timing(contentFade, {
      toValue: 1,
      duration: motionDuration.welcomeSlide,
      easing: easeStandard,
      useNativeDriver: true,
    });
    welcomeFadeRef.current = anim;
    anim.start(({ finished }) => {
      if (finished) welcomeFadeRef.current = null;
    });
    return () => anim.stop();
  }, [contentFade, index]);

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
    [activeId, contentFade, lottieSize, theme, visualBox, width],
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

      <View style={styles.shell}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.accessibility.skipWelcome}
          hitSlop={14}
          onPress={onComplete}
          style={({ pressed }) => [
            styles.skipFloating,
            {
              top: insets.top + 6,
              right: theme.layout.paddingHorizontal,
              opacity: pressed ? 0.65 : 1,
            },
          ]}>
          <AppText variant="bodySmall" color="accent" style={{ fontWeight: '600' }}>
            {copy.welcome.skip}
          </AppText>
        </Pressable>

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

            <Button
              variant="primary"
              fullWidth
              size="lg"
              onPress={goNext}
              style={{ borderRadius: pillRadius }}>
              {isLast ? copy.welcome.getStarted : copy.welcome.next}
            </Button>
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
    alignSelf: 'center',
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
  dot: {
    height: 7,
  },
});

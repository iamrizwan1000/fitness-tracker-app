import React, { useEffect } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const PARTICLE_COUNT = 16;

type ParticleProps = {
  index: number;
  progress: SharedValue<number>;
  color: string;
};

function Particle({ index, progress, color }: ParticleProps) {
  const angle = (index / PARTICLE_COUNT) * Math.PI * 2 + (index % 3) * 0.15;
  const distance = 38 + (index % 6) * 7;
  const wobble = index % 2 === 0 ? 1 : -1;

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const travel = p * distance;
    // 0 → peak mid-flight → 0 at end (avoids dots staying visible at p === 1)
    const fade = Math.sin(p * Math.PI);
    return {
      opacity: fade * fade,
      transform: [
        { translateX: Math.cos(angle) * travel + wobble * p * 4 },
        { translateY: Math.sin(angle) * travel - p * 6 },
        { scale: 0.35 + p * 0.85 },
        { rotate: `${p * 180 * wobble}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.dot,
        { backgroundColor: color },
        style,
      ]}
    />
  );
}

type RingProps = {
  progress: SharedValue<number>;
  color: string;
};

function RingRipple({ progress, color }: RingProps) {
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const fade = Math.sin(p * Math.PI);
    return {
      opacity: fade * 0.5,
      transform: [{ scale: 0.4 + p * 1.7 }],
      borderColor: color,
    };
  });

  return <Animated.View style={[styles.ring, style]} />;
}

export type CheerBurstProps = {
  /** Increment when a cheer succeeds for this row (e.g. timestamp). */
  burstKey: number;
  /** Accent colors for bubbles; typically theme accent + primary + warm. */
  palette: string[];
};

/**
 * Short “bubble blast” burst from the cheer action area — use with `burstKey` tied to success.
 */
export function CheerBurst({ burstKey, palette }: CheerBurstProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (burstKey === 0) {
      return;
    }
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: 520,
      easing: Easing.out(Easing.cubic),
    });
  }, [burstKey, progress]);

  if (burstKey === 0) {
    return null;
  }

  const ringColor = palette[0] ?? '#888';

  return (
    <View style={styles.wrap} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <RingRipple progress={progress} color={ringColor} />
      {Array.from({ length: PARTICLE_COUNT }, (_, i) => (
        <Particle
          key={i}
          index={i}
          progress={progress}
          color={palette[i % Math.max(1, palette.length)]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 4,
    top: '18%',
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  dot: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    left: '50%',
    top: '50%',
    marginLeft: -5.5,
    marginTop: -5.5,
  },
  ring: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    left: '50%',
    top: '50%',
    marginLeft: -28,
    marginTop: -28,
  },
});

export type AnimatedCheerRowProps = {
  burstKey: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

/** Subtle spring bounce on the row when `burstKey` updates (cheer success). */
export function AnimatedCheerRow({ burstKey, style, children }: AnimatedCheerRowProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (burstKey === 0) {
      return;
    }
    scale.value = 1;
    scale.value = withSequence(
      withSpring(1.04, { damping: 14, stiffness: 320 }),
      withSpring(1, { damping: 16, stiffness: 220 }),
    );
  }, [burstKey, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

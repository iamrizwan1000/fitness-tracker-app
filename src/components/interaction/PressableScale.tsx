import React, { type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const SPRING = { damping: 16, stiffness: 380, mass: 0.35 };

type Props = Omit<PressableProps, 'style'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Scale when pressed (default 0.96). */
  pressedScale?: number;
};

/**
 * Subtle press-down scale — use on hero tiles, chips, and custom CTAs for tactile feedback.
 */
export function PressableScale({
  children,
  style,
  pressedScale = 0.96,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <Pressable
      disabled={disabled}
      onPressIn={e => {
        if (!disabled) {
          scale.value = withSpring(pressedScale, SPRING);
        }
        onPressIn?.(e);
      }}
      onPressOut={e => {
        scale.value = withSpring(1, SPRING);
        onPressOut?.(e);
      }}
      {...rest}>
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

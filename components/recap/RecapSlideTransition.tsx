import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

interface RecapSlideTransitionProps {
  index: number;
  slideProgress: SharedValue<number>;
  isActive: boolean;
  children: React.ReactNode;
}

export const RecapSlideTransition: React.FC<RecapSlideTransitionProps> = ({
  index,
  slideProgress,
  isActive,
  children,
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    const diff = slideProgress.value - index;

    // Overlapping cross-dissolve so incoming & outgoing melt seamlessly together
    const opacity = interpolate(
      diff,
      [-0.78, -0.32, 0, 0.32, 0.78],
      [0, 0.52, 1, 0.52, 0],
      Extrapolation.CLAMP
    );

    const translateY = interpolate(
      diff,
      [-1, 0, 1],
      [-20, 0, 20],
      Extrapolation.CLAMP
    );

    const scale = interpolate(
      diff,
      [-1, 0, 1],
      [1.055, 1, 0.935],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  return (
    <Animated.View
      pointerEvents={isActive ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFill, animatedStyle]}
    >
      {children}
    </Animated.View>
  );
};

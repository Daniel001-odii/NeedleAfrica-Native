import React, { useEffect, useMemo } from 'react';
import { Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  Extrapolation,
  SharedValue,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { RECAP_BG_ASSETS } from '../../constants/recapAssets';
import { RECAP_SLIDE_THEMES } from '../../constants/recapThemes';
import { RecapSlideId } from '../../types/recap';

interface AnimatedRecapCanvasProps {
  slides: RecapSlideId[];
  slideProgress: SharedValue<number>;
}

function buildStops(values: string[]) {
  if (values.length <= 1) {
    const first = values[0] || '#2A0812';
    return { indices: [0, 1], colors: [first, first] };
  }
  return {
    indices: values.map((_, i) => i),
    colors: values,
  };
}

interface TextureLayerProps {
  slideId: RecapSlideId;
  index: number;
  maxOpacity: number;
  slideProgress: SharedValue<number>;
  bgZoom: SharedValue<number>;
  bgDriftY: SharedValue<number>;
}

const TextureLayer: React.FC<TextureLayerProps> = ({
  slideId,
  index,
  maxOpacity,
  slideProgress,
  bgZoom,
  bgDriftY,
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      slideProgress.value,
      [index - 0.85, index, index + 0.85],
      [0, maxOpacity, 0],
      Extrapolation.CLAMP
    );
    const transitionScale = interpolate(
      slideProgress.value,
      [index - 1, index, index + 1],
      [1.06, 1.0, 1.06],
      Extrapolation.CLAMP
    );
    return {
      opacity,
      transform: [
        { scale: transitionScale * bgZoom.value },
        { translateY: bgDriftY.value },
      ],
    };
  });

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, animatedStyle]}>
      <Image
        source={RECAP_BG_ASSETS[slideId]}
        style={styles.textureImage}
        resizeMode="cover"
      />
    </Animated.View>
  );
};

export const AnimatedRecapCanvas: React.FC<AnimatedRecapCanvasProps> = ({
  slides,
  slideProgress,
}) => {
  const bgZoom = useSharedValue(1);
  const bgDriftY = useSharedValue(0);

  useEffect(() => {
    bgZoom.value = withRepeat(
      withSequence(
        withTiming(1.14, { duration: 9000, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.0, { duration: 9000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    bgDriftY.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 11000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 11000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [bgZoom, bgDriftY]);

  const bgStops = useMemo(() => {
    const themes = slides.map((id) => RECAP_SLIDE_THEMES[id]);
    return buildStops(themes.map((t) => t.bgBase));
  }, [slides]);

  const baseBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      slideProgress.value,
      bgStops.indices,
      bgStops.colors
    ),
  }));

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, baseBgStyle]}>
      {slides.map((slideId, index) => (
        <TextureLayer
          key={`${slideId}-${index}`}
          slideId={slideId}
          index={index}
          maxOpacity={RECAP_SLIDE_THEMES[slideId].bgOverlayOpacity}
          slideProgress={slideProgress}
          bgZoom={bgZoom}
          bgDriftY={bgDriftY}
        />
      ))}

      {/* Medium-dark contrast scrim across all slides so foreground copy stays crisp */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0.52)', 'rgba(0,0,0,0.42)', 'rgba(0,0,0,0.58)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  textureImage: {
    width: '100%',
    height: '100%',
  },
});

import React, { useEffect } from 'react';
import {
  Image,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { RECAP_FONTS } from '../../../constants/recapFonts';

interface RecapWatermarkProps {
  text: string;
  color: string;
  fontSize?: number;
  top?: number;
}

export const RecapWatermark: React.FC<RecapWatermarkProps> = ({
  text,
  color,
  fontSize = 152,
  top = 12,
}) => (
  <View pointerEvents="none" style={[styles.watermarkWrap, { top }]}>
    <Text
      style={[
        styles.watermarkText,
        {
          color,
          fontSize,
          lineHeight: fontSize * 0.96,
        },
      ]}
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      {text}
    </Text>
  </View>
);

interface RecapSplitBannerProps {
  leftValue: string | number;
  leftLabel: string;
  rightValue: string | number;
  rightLabel: string;
  rightBgColor: string;
  leftTextColor: string;
  delay?: number;
}

export const RecapSplitBanner: React.FC<RecapSplitBannerProps> = ({
  leftValue,
  leftLabel,
  rightValue,
  rightLabel,
  rightBgColor,
  leftTextColor,
  delay = 220,
}) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(420)}
    style={styles.splitBannerOuter}
  >
    <View style={styles.splitLeft}>
      <Text style={[styles.splitValue, { color: leftTextColor }]}>{leftValue}</Text>
      <Text style={[styles.splitLabel, { color: leftTextColor }]} numberOfLines={1}>
        {leftLabel}
      </Text>
    </View>
    <View style={[styles.splitRight, { backgroundColor: rightBgColor }]}>
      <Text style={[styles.splitValue, { color: '#FFFFFF' }]}>{rightValue}</Text>
      <Text style={[styles.splitLabel, { color: 'rgba(255,255,255,0.92)' }]} numberOfLines={1}>
        {rightLabel}
      </Text>
    </View>
  </Animated.View>
);

interface RecapAliveAssetProps {
  source: ImageSourcePropType;
  containerStyle?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  delay?: number;
  floatRange?: number;
  rotateDeg?: number;
}

export const RecapAliveAsset: React.FC<RecapAliveAssetProps> = ({
  source,
  containerStyle,
  imageStyle,
  delay = 180,
  floatRange = 9,
  rotateDeg = 1.4,
}) => {
  const floatY = useSharedValue(0);
  const pulse = useSharedValue(1);
  const tilt = useSharedValue(-rotateDeg);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-floatRange, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(floatRange * 0.45, { duration: 2400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.045, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.0, { duration: 2800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    tilt.value = withRepeat(
      withSequence(
        withTiming(rotateDeg, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
        withTiming(-rotateDeg, { duration: 3200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [floatY, pulse, tilt, floatRange, rotateDeg]);

  const aliveStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: floatY.value },
      { scale: pulse.value },
      { rotate: `${tilt.value}deg` },
    ],
  }));

  return (
    <Animated.View
      entering={FadeIn.delay(delay).duration(500)}
      pointerEvents="none"
      style={containerStyle}
    >
      <Animated.View style={aliveStyle}>
        <Image source={source} style={imageStyle} resizeMode="contain" />
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  watermarkWrap: {
    position: 'absolute',
    left: -14,
    right: -14,
    zIndex: 0,
  },
  watermarkText: {
    fontFamily: RECAP_FONTS.display,
    letterSpacing: -4,
  },
  splitBannerOuter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: -22,
    height: 60,
    overflow: 'hidden',
  },
  splitLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    paddingLeft: 22,
    paddingRight: 12,
  },
  splitRight: {
    height: '100%',
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    paddingLeft: 22,
    paddingRight: 22,
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    justifyContent: 'center',
    alignSelf: 'stretch',
    paddingTop: 14,
  },
  splitValue: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 24,
  },
  splitLabel: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 13,
  },
});

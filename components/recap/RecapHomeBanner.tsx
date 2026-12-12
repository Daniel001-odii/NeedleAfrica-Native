import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight2, MagicStar } from 'iconsax-react-native';
import { RECAP_FONTS } from '../../constants/recapFonts';

interface RecapHomeBannerProps {
  year: number;
  hasSeen?: boolean;
  onPress: () => void;
}

export const RecapHomeBanner: React.FC<RecapHomeBannerProps> = ({
  year,
  onPress,
}) => {
  const shimmerX = useSharedValue(-120);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(380, { duration: 2800, easing: Easing.inOut(Easing.ease) }),
      -1,
      false
    );
  }, [shimmerX]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }, { rotate: '22deg' }],
  }));

  return (
    <TouchableOpacity activeOpacity={0.88} onPress={onPress} style={styles.wrapper}>
      <LinearGradient
        colors={['#21000A', '#6B1333', '#FF5678']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.strip}
      >
        <Animated.View style={[styles.shimmer, shimmerStyle]} pointerEvents="none" />

        <View style={styles.left}>
          <MagicStar size={16} color="#FDB022" variant="Bold" />
          <Text style={styles.title} numberOfLines={1}>
            NeedleX Wrapped {year}
          </Text>
        </View>

        <ArrowRight2 size={16} color="#FFFFFF" variant="Linear" />
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  strip: {
    height: 44,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: -30,
    width: 56,
    height: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  title: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 14,
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
});

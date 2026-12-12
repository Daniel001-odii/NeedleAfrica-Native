import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset } from './RecapSlidePrimitives';

interface IntroSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const IntroSlide: React.FC<IntroSlideProps> = ({ recap, theme, isActive }) => {
  return (
    <View style={styles.container}>
      <Animated.View
        key={isActive ? 'intro-title-active' : 'intro-title'}
        entering={FadeInUp.delay(100).duration(480)}
        style={styles.titleBlock}
      >
        <Text
          style={[styles.heroTitle, { color: theme.textPrimary }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          NEEDLEX
        </Text>
        <Text
          style={[styles.heroTitle, { color: theme.textPrimary }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          UNWRAPPED
        </Text>
        <Text
          style={[styles.heroTitle, { color: theme.textPrimary }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {recap.year}
        </Text>
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.giftBox}
        containerStyle={styles.giftBoxWrap}
        imageStyle={styles.giftBoxImg}
        delay={200}
        floatRange={10}
        rotateDeg={1.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleBlock: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 155,
    zIndex: 2,
    paddingHorizontal: 8,
  },
  heroTitle: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 38,
    lineHeight: 44,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  giftBoxWrap: {
    position: 'absolute',
    bottom: -165,
    left: -30,
    right: -30,
    alignItems: 'center',
    zIndex: 1,
  },
  giftBoxImg: {
    width: 420,
    height: 400,
  },
});

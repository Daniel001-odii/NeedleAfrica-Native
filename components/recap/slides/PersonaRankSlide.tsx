import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset, RecapWatermark } from './RecapSlidePrimitives';

interface PersonaRankSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const PersonaRankSlide: React.FC<PersonaRankSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const { topPercentile } = recap.ranking;
  const { title, tagline } = recap.persona;

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={`${topPercentile}%`}
        color={theme.watermarkColor}
        fontSize={165}
        top={18}
      />

      <Animated.View
        key={isActive ? 'persona-hero-active' : 'persona-hero'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <Text style={styles.eyebrow}>A LITTLE RECOGNITION FROM US</Text>
        <Text style={styles.rankTitle}>TOP {topPercentile}%</Text>
        <Text style={styles.rankSub}>of NeedleAfrica&apos;s Designers</Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(180).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.personaTitle}>{title}</Text>
        <Text style={styles.personaTagline}>{tagline}</Text>
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.stars}
        containerStyle={styles.trophyWrap}
        imageStyle={styles.trophyImg}
        delay={220}
        floatRange={9}
        rotateDeg={1.4}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
    gap: 44,
  },
  heroBlock: {
    zIndex: 2,
  },
  eyebrow: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
    letterSpacing: 1.1,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  rankTitle: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 54,
    lineHeight: 60,
    color: '#FFFFFF',
  },
  rankSub: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 21,
    color: '#FFFFFF',
    marginTop: 2,
  },
  editorialBlock: {
    zIndex: 2,
    gap: 10,
    maxWidth: '82%',
  },
  personaTitle: {
    fontFamily: RECAP_FONTS.displaySemiBold,
    fontSize: 32,
    lineHeight: 38,
    color: '#FFFFFF',
  },
  personaTagline: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.92)',
  },
  trophyWrap: {
    position: 'absolute',
    right: -55,
    bottom: -140,
    zIndex: 1,
  },
  trophyImg: {
    width: 360,
    height: 340,
  },
});

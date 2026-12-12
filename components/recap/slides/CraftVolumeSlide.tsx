import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset, RecapSplitBanner, RecapWatermark } from './RecapSlidePrimitives';

interface CraftVolumeSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const CraftVolumeSlide: React.FC<CraftVolumeSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const { ordersCreated, ordersDelivered } = recap.craft;
  const ordersInProgress =
    recap.craft.ordersInProgress ?? Math.max(0, ordersCreated - ordersDelivered);

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={String(ordersCreated)}
        color={theme.watermarkColor}
        fontSize={190}
        top={18}
      />

      <Animated.View
        key={isActive ? 'craft-hero-active' : 'craft-hero'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <Text style={styles.eyebrow}>YOUR YEAR IN ORDERS</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricValue}>{ordersCreated}</Text>
          <Text style={styles.metricUnit}> orders created</Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(160).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.headline}>You kept those{'\n'}hands busy!</Text>
        <Text style={styles.subtitle}>
          Every order started with someone trusting you to bring their vision to life. And you did your thing!
        </Text>
      </Animated.View>

      <View style={styles.bannerWrap}>
        <RecapSplitBanner
          leftValue={ordersDelivered}
          leftLabel="orders delivered"
          rightValue={ordersInProgress}
          rightLabel="still in progress"
          rightBgColor={theme.cardSurfaceAlt}
          leftTextColor={theme.accent}
        />
      </View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.clothingRack}
        containerStyle={styles.rackWrap}
        imageStyle={styles.rackImg}
        delay={220}
        floatRange={7}
        rotateDeg={1.0}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
    gap: 28,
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
  metricRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  metricValue: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 56,
    lineHeight: 60,
    color: '#FFFFFF',
  },
  metricUnit: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 22,
    color: '#FFFFFF',
  },
  editorialBlock: {
    zIndex: 2,
    gap: 10,
  },
  headline: {
    fontFamily: RECAP_FONTS.displaySemiBold,
    fontSize: 32,
    lineHeight: 37,
    color: '#FFFFFF',
  },
  subtitle: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  bannerWrap: {
    zIndex: 2,
    marginTop: 4,
  },
  rackWrap: {
    position: 'absolute',
    left: -40,
    right: -40,
    bottom: -145,
    alignItems: 'center',
    zIndex: 1,
  },
  rackImg: {
    width: 460,
    height: 315,
  },
});

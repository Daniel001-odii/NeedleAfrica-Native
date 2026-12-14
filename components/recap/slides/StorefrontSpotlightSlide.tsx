import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapSplitBanner, RecapWatermark } from './RecapSlidePrimitives';

interface StorefrontSpotlightSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const StorefrontSpotlightSlide: React.FC<StorefrontSpotlightSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const { catalogViews, catalogItemViews, storefrontRequestsCount, instantBidsWon } =
    recap.storefront;
  const totalVisitors = catalogViews + catalogItemViews || storefrontRequestsCount || 0;
  const hasActivity = totalVisitors > 0 || storefrontRequestsCount > 0 || instantBidsWon > 0;

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={String(totalVisitors)}
        color={theme.watermarkColor}
        fontSize={180}
        top={18}
      />

      <Animated.View
        key={isActive ? 'store-hero-active' : 'store-hero'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <Text style={styles.eyebrow}>YOUR PEOPLE, YOUR YEAR</Text>
        <Text style={styles.metricValue}>{totalVisitors}</Text>
        <Text style={styles.metricUnit}>
          {hasActivity ? 'people checked out your craft' : 'storefront visits logged so far'}
        </Text>
      </Animated.View>

      <View style={styles.bannerWrap}>
        <RecapSplitBanner
          leftValue={instantBidsWon}
          leftLabel="bids won"
          rightValue={storefrontRequestsCount}
          rightLabel="storefront requests"
          rightBgColor={theme.cardSurfaceAlt}
          leftTextColor={theme.accent}
        />
      </View>

      <Animated.View
        entering={FadeInUp.delay(220).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.headline}>
          {hasActivity
            ? 'Your digital\nshowroom had\nvisitors!'
            : 'Your digital\nshowroom is\nready to shine!'}
        </Text>
        <Text style={styles.subtitle}>
          {hasActivity
            ? "Your work didn't just stay in the studio. People were discovering it, checking it out and showing interest."
            : 'Share your NeedleX catalog link with clients so they can browse your designs and send requests directly.'}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
    gap: 32,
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
  metricValue: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 56,
    lineHeight: 60,
    color: '#FFFFFF',
  },
  metricUnit: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 22,
    lineHeight: 28,
    color: '#FFFFFF',
    marginTop: 2,
  },
  bannerWrap: {
    zIndex: 2,
  },
  editorialBlock: {
    zIndex: 2,
    gap: 12,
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
    color: 'rgba(255,255,255,0.9)',
  },
});

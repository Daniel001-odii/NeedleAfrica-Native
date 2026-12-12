import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import {
  RecapSlideTheme,
  formatCompactRecapCurrency,
} from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset, RecapWatermark } from './RecapSlidePrimitives';

interface PeakSeasonSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const PeakSeasonSlide: React.FC<PeakSeasonSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const busiestMonth = recap.rhythm.busiestMonth;
  const monthName = busiestMonth?.monthName || 'December';
  const monthAbbr = monthName.slice(0, 3).toUpperCase();
  const orderCount = busiestMonth?.orderCount ?? recap.craft.ordersCreated;
  const revenue = busiestMonth?.revenue ?? recap.finance.totalBooked;
  const currency = recap.designer.currency || 'NGN';
  const formattedRev = formatCompactRecapCurrency(revenue, currency);

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={monthAbbr}
        color={theme.watermarkColor}
        fontSize={165}
        top={18}
      />

      <Animated.View
        key={isActive ? 'peak-hero-active' : 'peak-hero'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <Text style={styles.eyebrow}>YOUR BIGGEST ORDER MONTH</Text>
        <Text style={styles.monthTitle} numberOfLines={1} adjustsFontSizeToFit>
          {monthName}
        </Text>
        <Text style={styles.subMetric}>
          {orderCount} orders worth {formattedRev}
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(180).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.headline}>Booked and busy{'\n'}from day one.</Text>
        <Text style={styles.subtitle}>
          Zero dulling this month. Here is the total value of work customers trusted you with. Pure doings!
        </Text>
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.nairaNotes}
        containerStyle={styles.notesWrap}
        imageStyle={styles.notesImg}
        delay={220}
        floatRange={9}
        rotateDeg={1.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
    gap: 56,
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
  monthTitle: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 52,
    lineHeight: 58,
    color: '#FFFFFF',
  },
  subMetric: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 4,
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
    color: 'rgba(255, 255, 255, 0.85)',
  },
  notesWrap: {
    position: 'absolute',
    left: -34,
    right: -34,
    bottom: -140,
    alignItems: 'center',
    zIndex: 1,
  },
  notesImg: {
    width: 450,
    height: 300,
  },
});

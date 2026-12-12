import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Eye, EyeSlash } from 'iconsax-react-native';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import {
  RecapSlideTheme,
  formatCompactRecapCurrency,
} from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset, RecapWatermark } from './RecapSlidePrimitives';

interface RevenueSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
  hideAmounts: boolean;
  onToggleHideAmounts: () => void;
  isCapturing: boolean;
}

export const RevenueSlide: React.FC<RevenueSlideProps> = ({
  recap,
  theme,
  isActive,
  hideAmounts,
  onToggleHideAmounts,
  isCapturing,
}) => {
  const { totalBooked, totalRevenue } = recap.finance;
  const currency = recap.designer.currency || 'NGN';
  const headlineAmount = totalBooked || totalRevenue;
  const compactAmount = formatCompactRecapCurrency(headlineAmount, currency);
  const watermarkValue = compactAmount.replace(/^[^\d]+/, '');

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={hideAmounts ? '•••' : watermarkValue}
        color={theme.watermarkColor}
        fontSize={155}
        top={16}
      />

      <Animated.View
        key={isActive ? 'rev-hero-active' : 'rev-hero'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <View style={styles.eyebrowRow}>
          <Text style={styles.eyebrow}>YOUR CRAFT, YOUR BAG</Text>
          {!isCapturing && (
            <TouchableOpacity
              onPress={onToggleHideAmounts}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={styles.privacyBtn}
              accessibilityLabel={hideAmounts ? 'Show amounts' : 'Hide amounts'}
            >
              {hideAmounts ? (
                <EyeSlash size={16} color="#FFFFFF" variant="Bold" />
              ) : (
                <Eye size={16} color="#FFFFFF" variant="Bold" />
              )}
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit>
          {hideAmounts ? '₦ •••••' : compactAmount}
        </Text>
        <Text style={styles.metricUnit}>worth of orders booked</Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(180).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.headline}>Your ideas are{'\n'}making bank.</Text>
        <Text style={styles.subtitle}>
          Every stitch added up. This is the value of the work customers trusted you with this year. Not small thing!
        </Text>
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.coins}
        containerStyle={styles.coinsWrap}
        imageStyle={styles.coinsImg}
        delay={220}
        floatRange={10}
        rotateDeg={1.6}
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
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  eyebrow: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
    letterSpacing: 1.1,
    color: '#FFFFFF',
  },
  privacyBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 56,
    lineHeight: 62,
    color: '#FFFFFF',
  },
  metricUnit: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 2,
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
    color: 'rgba(255, 255, 255, 0.92)',
  },
  coinsWrap: {
    position: 'absolute',
    left: -34,
    right: -34,
    bottom: -145,
    alignItems: 'center',
    zIndex: 1,
  },
  coinsImg: {
    width: 440,
    height: 310,
  },
});

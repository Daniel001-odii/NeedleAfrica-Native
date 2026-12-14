import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset, RecapWatermark } from './RecapSlidePrimitives';

interface NewClientsSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const NewClientsSlide: React.FC<NewClientsSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const { newClientsAdded, repeatRate } = recap.clients;
  const hasClients = newClientsAdded > 0;

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={String(newClientsAdded)}
        color={theme.watermarkColor}
        fontSize={190}
        top={18}
      />

      <Animated.View
        key={isActive ? 'new-clients-active' : 'new-clients'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <Text style={styles.eyebrow}>YOUR PEOPLE, YOUR YEAR</Text>
        <Text style={styles.metricValue}>{newClientsAdded}</Text>
        <Text style={styles.metricUnit}>
          {hasClients ? 'new clients welcomed' : 'new client profiles logged'}
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(160).duration(450)}
        style={styles.repeatSection}
      >
        <Text style={styles.repeatEyebrow}>THEY CAME BACK FOR MORE</Text>
        <View style={[styles.repeatBanner, { backgroundColor: theme.cardBg }]}>
          <Text style={styles.repeatPct}>{repeatRate}%</Text>
          <Text style={styles.repeatLabel}>
            {hasClients
              ? 'of your clients returned for another order.'
              : 'Save client profiles on orders to track your repeat rate.'}
          </Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(220).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.headline}>
          {hasClients
            ? 'New faces came\nthrough your door!'
            : 'Your atelier doors\nare wide open!'}
        </Text>
        <Text style={styles.subtitle}>
          {hasClients
            ? 'Every new client started with someone choosing you. Thanks for making room for their ideas, one outfit at a time.'
            : 'Log each client you serve in NeedleX to unlock deeper loyalty and repeat-client insights next year.'}
        </Text>
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.balloons}
        containerStyle={styles.balloonsWrap}
        imageStyle={styles.balloonsImg}
        delay={240}
        floatRange={10}
        rotateDeg={1.6}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 44,
    gap: 24,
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
    color: '#FFFFFF',
    marginTop: 2,
  },
  repeatSection: {
    zIndex: 2,
    gap: 8,
  },
  repeatEyebrow: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    color: '#FFFFFF',
    textAlign: 'right',
  },
  repeatBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 20,
    marginRight: -22,
    paddingVertical: 16,
    paddingLeft: 24,
    paddingRight: 22,
    borderTopLeftRadius: 32,
    borderBottomLeftRadius: 32,
  },
  repeatPct: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 26,
    color: '#FFFFFF',
  },
  repeatLabel: {
    flex: 1,
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.92)',
  },
  editorialBlock: {
    zIndex: 2,
    gap: 10,
  },
  headline: {
    fontFamily: RECAP_FONTS.displaySemiBold,
    fontSize: 30,
    lineHeight: 36,
    color: '#FFFFFF',
  },
  subtitle: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.9)',
  },
  balloonsWrap: {
    position: 'absolute',
    left: -34,
    right: -34,
    bottom: -155,
    alignItems: 'center',
    zIndex: 1,
  },
  balloonsImg: {
    width: 410,
    height: 290,
  },
});

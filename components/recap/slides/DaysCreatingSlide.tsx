import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset, RecapWatermark } from './RecapSlidePrimitives';

interface DaysCreatingSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const DaysCreatingSlide: React.FC<DaysCreatingSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const days = Math.max(1, recap.designer.daysOnPlatform || 1);
  const firstName = recap.designer.firstName || 'Designer';
  const initials = firstName.slice(0, 2).toUpperCase();

  return (
    <View style={styles.container}>
      <RecapWatermark
        text={String(days)}
        color={theme.watermarkColor}
        fontSize={185}
        top={18}
      />

      <Animated.View
        key={isActive ? 'days-hero-active' : 'days-hero'}
        entering={FadeInUp.delay(90).duration(450)}
        style={styles.heroBlock}
      >
        <Text style={styles.eyebrow}>YOU&apos;VE BEEN CREATING WITH US FOR</Text>
        <View style={styles.metricRow}>
          <Text style={styles.metricValue}>{days}</Text>
          <Text style={styles.metricUnit}> days</Text>
        </View>
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.calendar}
        containerStyle={styles.calendarWrap}
        imageStyle={styles.calendarImg}
        delay={160}
        floatRange={8}
        rotateDeg={1.8}
      />

      <Animated.View
        entering={FadeInUp.delay(220).duration(450)}
        style={styles.bottomBlock}
      >
        <View style={styles.userPill}>
          {recap.designer.profilePicture ? (
            <Image
              source={{ uri: recap.designer.profilePicture }}
              style={styles.avatarImg}
            />
          ) : (
            <View style={[styles.avatarFallback, { backgroundColor: theme.bgBase }]}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>
          )}
          <Text style={[styles.userName, { color: theme.accent }]} numberOfLines={1}>
            {firstName}
          </Text>
        </View>

        <Text style={styles.headline}>what a year you&apos;ve had!</Text>
        <Text style={styles.subtitle}>
          From the fittings to the finished outfits, you&apos;ve been making things happen. Let&apos;s unwrap your year.
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 24,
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
  calendarWrap: {
    position: 'absolute',
    right: -48,
    top: '28%',
    zIndex: 1,
  },
  calendarImg: {
    width: 265,
    height: 265,
  },
  bottomBlock: {
    zIndex: 2,
    gap: 10,
  },
  userPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingLeft: 7,
    paddingRight: 18,
    borderRadius: 999,
    marginBottom: 4,
  },
  avatarImg: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  userName: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 22,
    maxWidth: 210,
  },
  headline: {
    fontFamily: RECAP_FONTS.displaySemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: '#FFFFFF',
  },
  subtitle: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255, 255, 255, 0.9)',
  },
});

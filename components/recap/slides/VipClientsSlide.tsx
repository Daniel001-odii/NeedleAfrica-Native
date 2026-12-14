import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { RecapAliveAsset } from './RecapSlidePrimitives';

interface VipClientsSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
}

export const VipClientsSlide: React.FC<VipClientsSlideProps> = ({
  recap,
  theme,
  isActive,
}) => {
  const vip = recap.clients.vipClient;
  const hasVip = Boolean(vip);
  const displayName = vip?.fullName || vip?.firstName || 'Your Next Superfan';
  const orderCount = vip?.orderCount ?? 0;
  const initials = hasVip
    ? displayName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('')
    : 'VIP';

  return (
    <View style={styles.container}>
      <Animated.View
        key={isActive ? 'vip-ring-active' : 'vip-ring'}
        entering={FadeIn.delay(90).duration(480)}
        style={styles.avatarRing}
      >
        <View style={styles.avatarInner}>
          {vip?.profilePicture ? (
            <Image source={{ uri: vip.profilePicture }} style={styles.avatarImg} />
          ) : (
            <View style={[styles.avatarFallback, { backgroundColor: theme.accent }]}>
              <Text style={styles.avatarInitials}>{initials || 'VIP'}</Text>
            </View>
          )}
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(180).duration(450)}
        style={styles.textBlock}
      >
        <Text style={styles.eyebrow}>YOUR BIGGEST FAN</Text>
        <Text style={styles.vipName} numberOfLines={2}>
          {displayName}
        </Text>
        {hasVip ? (
          <Text style={styles.subline}>
            Booked <Text style={styles.boldCount}>{orderCount} {orderCount === 1 ? 'time' : 'times'}</Text> this year.
          </Text>
        ) : (
          <Text style={styles.subline}>
            Link orders to client profiles to spotlight your #1 fan next year.
          </Text>
        )}
      </Animated.View>

      <RecapAliveAsset
        source={RECAP_FG_ASSETS.stars}
        containerStyle={styles.starsWrap}
        imageStyle={styles.starsImg}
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
    alignItems: 'center',
    paddingTop: 34,
    gap: 24,
  },
  avatarRing: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 5,
    borderColor: '#FFFFFF',
    borderStyle: 'dashed',
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 52,
    color: '#FFFFFF',
  },
  textBlock: {
    alignItems: 'center',
    zIndex: 2,
    gap: 8,
  },
  eyebrow: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },
  vipName: {
    fontFamily: RECAP_FONTS.displaySemiBold,
    fontSize: 30,
    lineHeight: 36,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subline: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 15,
    color: 'rgba(255,255,255,0.88)',
  },
  boldCount: {
    fontFamily: RECAP_FONTS.bodyBold,
    color: '#FFFFFF',
  },
  starsWrap: {
    position: 'absolute',
    left: -38,
    right: -38,
    bottom: -145,
    alignItems: 'center',
    zIndex: 1,
  },
  starsImg: {
    width: 440,
    height: 300,
  },
});

import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  Extrapolation,
  FadeInUp,
  SharedValue,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { RECAP_BG_ASSETS, RECAP_FG_ASSETS } from '../../../constants/recapAssets';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import {
  RecapSlideTheme,
  SUMMARY_POSTER_THEMES,
  SummaryPosterColorKey,
  formatRecapCurrency,
} from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { useRecapInteraction } from '../RecapInteractionContext';

const APP_ICON = require('../../../assets/app-icon.png');
const COLOR_KEYS: SummaryPosterColorKey[] = ['green', 'orange', 'pink', 'blue'];
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 56;
const CARD_GAP = 14;

interface SummaryPosterSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
  hideAmounts: boolean;
  onToggleHideAmounts: () => void;
  isCapturing: boolean;
  onSwipeToPrevStory?: () => void;
}

interface CarouselPosterCardProps {
  colorKey: SummaryPosterColorKey;
  index: number;
  carouselIndex: SharedValue<number>;
  isSelected: boolean;
  isCapturing: boolean;
  onSelect: (key: SummaryPosterColorKey) => void;
  recap: YearlyRecapPayload;
  formattedBooked: string;
  topStyleName: string;
  vipName: string;
  vipInitials: string;
  vipOrderCount: number;
  isCompactHeight: boolean;
}

const CarouselPosterCard: React.FC<CarouselPosterCardProps> = ({
  colorKey,
  index,
  carouselIndex,
  isSelected,
  isCapturing,
  onSelect,
  recap,
  formattedBooked,
  topStyleName,
  vipName,
  vipInitials,
  vipOrderCount,
  isCompactHeight,
}) => {
  const posterTheme = SUMMARY_POSTER_THEMES[colorKey];

  const textureSource =
    posterTheme.texture === 'tie_dye_green'
      ? RECAP_BG_ASSETS.signature_styles
      : posterTheme.texture === 'geo_orange'
      ? RECAP_BG_ASSETS.revenue
      : posterTheme.texture === 'geo_blue'
      ? RECAP_BG_ASSETS.craft_volume
      : RECAP_BG_ASSETS.intro;

  const animatedCardStyle = useAnimatedStyle(() => {
    const diff = index - carouselIndex.value;
    const absDiff = Math.abs(diff);

    const translateX = diff * (CARD_WIDTH + CARD_GAP);
    const scale = interpolate(absDiff, [0, 1, 2], [1, 0.9, 0.84], Extrapolation.CLAMP);
    const opacity = interpolate(absDiff, [0, 1, 1.8], [1, 0.55, 0], Extrapolation.CLAMP);

    return {
      transform: [{ translateX }, { scale }],
      opacity,
      zIndex: Math.round(10 - absDiff * 4),
    };
  });

  const cardTapGesture = Gesture.Tap()
    .enabled(!isSelected && !isCapturing)
    .onEnd(() => {
      runOnJS(onSelect)(colorKey);
    });

  if (isCapturing && !isSelected) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.posterCardWrap,
        isCapturing ? styles.posterCardCapture : animatedCardStyle,
      ]}
    >
      <GestureDetector gesture={cardTapGesture}>
        <View style={[styles.posterCard, { backgroundColor: posterTheme.dotColor }]}>
        <LinearGradient
          colors={posterTheme.gradientColors}
          locations={[0, 0.32, 1]}
          style={[
            styles.posterGradient,
            isCompactHeight && styles.posterGradientCompact,
          ]}
        >
          <Image
            source={textureSource}
            style={[StyleSheet.absoluteFill, styles.cardTexture]}
            resizeMode="cover"
          />

          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.headerLeft}>
              <View style={styles.brandRow}>
                <Image source={APP_ICON} style={styles.brandIcon} />
                <Text style={[styles.brandName, { color: posterTheme.accentText }]}>
                  NeedleX
                </Text>
                <Text style={styles.presentsText}>PRESENTS</Text>
              </View>
              <Text style={styles.cardTitle}>Your Year in Fashion</Text>
            </View>

            <Image
              source={RECAP_FG_ASSETS.stars}
              style={styles.trophyMini}
              resizeMode="contain"
            />
          </View>

          {/* Stats */}
          <View style={[styles.statsList, isCompactHeight && styles.statsListCompact]}>
            <View style={styles.statRow}>
              <Text style={styles.statValue}>{recap.craft.ordersCreated}</Text>
              <Text style={styles.statLabel}>Orders Created</Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {formattedBooked}
              </Text>
              <Text style={styles.statLabel}>Orders Booked</Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statValue}>{recap.clients.newClientsAdded}</Text>
              <Text style={styles.statLabel}>New Clients</Text>
            </View>

            <View style={styles.statRow}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {topStyleName}
              </Text>
              <Text style={styles.statLabel}>Your Signature Style</Text>
            </View>
          </View>

          {/* Biggest Fan Inner Pill */}
          <View style={styles.fanCard}>
            <View style={[styles.fanAvatar, { borderColor: posterTheme.dotColor }]}>
              {recap.clients.vipClient?.profilePicture ? (
                <Image
                  source={{ uri: recap.clients.vipClient.profilePicture }}
                  style={styles.fanAvatarImg}
                />
              ) : (
                <View
                  style={[
                    styles.fanAvatarFallback,
                    { backgroundColor: posterTheme.dotColor },
                  ]}
                >
                  <Text style={styles.fanInitials}>{vipInitials || 'VIP'}</Text>
                </View>
              )}
            </View>
            <View style={styles.fanTextCol}>
              <Text style={styles.fanEyebrow}>
                {vipOrderCount > 0
                  ? `YOUR BIGGEST FAN · ${vipOrderCount} ${vipOrderCount === 1 ? 'ORDER' : 'ORDERS'}`
                  : 'YOUR BIGGEST FAN'}
              </Text>
              <Text style={styles.fanName} numberOfLines={1}>
                {vipName}
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.cardFooter}>
            <Image source={APP_ICON} style={styles.footerIcon} />
            <Text style={styles.footerText}>NEEDLEX UNWRAPPED</Text>
          </View>
        </LinearGradient>
        </View>
      </GestureDetector>
    </Animated.View>
  );
};

export const SummaryPosterSlide: React.FC<SummaryPosterSlideProps> = ({
  recap,
  isActive,
  hideAmounts,
  isCapturing,
  onSwipeToPrevStory,
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const isCompactHeight = windowHeight < 740;
  const { notifyInteraction } = useRecapInteraction();
  const [selectedColor, setSelectedColor] = useState<SummaryPosterColorKey>('pink');
  const carouselIndex = useSharedValue(COLOR_KEYS.indexOf('pink'));
  const panStartIndex = useSharedValue(COLOR_KEYS.indexOf('pink'));

  useEffect(() => {
    const targetIdx = COLOR_KEYS.indexOf(selectedColor);
    carouselIndex.value = withTiming(targetIdx, {
      duration: 380,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [selectedColor, carouselIndex]);

  const currency = recap.designer.currency || 'NGN';
  const totalBooked = recap.finance.totalBooked || recap.finance.totalRevenue;
  const formattedBooked = hideAmounts
    ? '₦ •••••'
    : formatRecapCurrency(totalBooked, currency);
  const topStyleName = recap.styles.topStyles[0]?.name || 'Bespoke Couture';
  const vipOrderCount = recap.clients.vipClient?.orderCount ?? 0;
  const vipName =
    recap.clients.vipClient?.fullName ||
    recap.clients.vipClient?.firstName ||
    'Your Loyal Clients';
  const vipInitials = vipName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSelectColor = (key: SummaryPosterColorKey) => {
    notifyInteraction();
    setSelectedColor(key);
  };

  const cardPanGesture = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .failOffsetY([-16, 16])
    .onStart(() => {
      panStartIndex.value = COLOR_KEYS.indexOf(selectedColor);
      runOnJS(notifyInteraction)();
    })
    .onUpdate((event) => {
      if (isCapturing) return;
      const delta = -event.translationX / (CARD_WIDTH * 0.65);
      const next = Math.max(
        -0.35,
        Math.min(COLOR_KEYS.length - 1 + 0.35, panStartIndex.value + delta)
      );
      carouselIndex.value = next;
    })
    .onEnd((event) => {
      if (isCapturing) return;
      if (
        panStartIndex.value === 0 &&
        (event.translationX > 60 || event.velocityX > 450) &&
        onSwipeToPrevStory
      ) {
        carouselIndex.value = withTiming(0, { duration: 200 });
        runOnJS(onSwipeToPrevStory)();
        return;
      }
      const projected = carouselIndex.value + (-event.velocityX / SCREEN_WIDTH) * 0.2;
      const targetIdx = Math.max(0, Math.min(COLOR_KEYS.length - 1, Math.round(projected)));
      const nextKey = COLOR_KEYS[targetIdx];
      carouselIndex.value = withTiming(targetIdx, {
        duration: 300,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });
      runOnJS(handleSelectColor)(nextKey);
    });

  return (
    <View style={styles.container}>
      <GestureDetector gesture={cardPanGesture}>
        <Animated.View
          key={isActive ? 'poster-stage-active' : 'poster-stage'}
          entering={FadeInUp.delay(90).duration(460)}
          style={[styles.carouselStage, isCompactHeight && styles.carouselStageCompact]}
        >
          {COLOR_KEYS.map((key, idx) => (
            <CarouselPosterCard
              key={key}
              colorKey={key}
              index={idx}
              carouselIndex={carouselIndex}
              isSelected={key === selectedColor}
              isCapturing={isCapturing}
              onSelect={handleSelectColor}
              recap={recap}
              formattedBooked={formattedBooked}
              topStyleName={topStyleName}
              vipName={vipName}
              vipInitials={vipInitials}
              vipOrderCount={vipOrderCount}
              isCompactHeight={isCompactHeight}
            />
          ))}
        </Animated.View>
      </GestureDetector>

      {/* Color Theme Switcher Dots */}
      {!isCapturing && (
        <View style={styles.dotsRow}>
          {COLOR_KEYS.map((key) => {
            const option = SUMMARY_POSTER_THEMES[key];
            const isSelected = key === selectedColor;
            return (
              <TouchableOpacity
                key={key}
                onPressIn={notifyInteraction}
                onPress={() => handleSelectColor(key)}
                activeOpacity={0.8}
                hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
                style={[
                  styles.colorDot,
                  { backgroundColor: option.dotColor },
                  isSelected && styles.colorDotSelected,
                ]}
                accessibilityLabel={`Switch poster theme to ${key}`}
              />
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },
  carouselStage: {
    width: CARD_WIDTH,
    height: 446,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselStageCompact: {
    height: 396,
  },
  posterCardWrap: {
    position: 'absolute',
    width: CARD_WIDTH,
  },
  posterCardCapture: {
    transform: [{ translateX: 0 }, { scale: 1 }],
    opacity: 1,
    zIndex: 10,
  },
  posterCard: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
  },
  posterGradient: {
    padding: 18,
    gap: 16,
  },
  posterGradientCompact: {
    padding: 14,
    gap: 10,
  },
  cardTexture: {
    opacity: 0.16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flex: 1,
    gap: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  brandName: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
  },
  presentsText: {
    fontFamily: RECAP_FONTS.bodySemiBold,
    fontSize: 10,
    letterSpacing: 1,
    color: '#999999',
  },
  cardTitle: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 22,
    lineHeight: 26,
    color: '#141414',
  },
  trophyMini: {
    width: 48,
    height: 48,
  },
  statsList: {
    gap: 12,
    paddingVertical: 4,
  },
  statsListCompact: {
    gap: 8,
    paddingVertical: 2,
  },
  statRow: {
    gap: 1,
  },
  statValue: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 18,
    color: '#FFFFFF',
  },
  statLabel: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.82)',
  },
  fanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
  },
  fanAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    padding: 2,
    overflow: 'hidden',
  },
  fanAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  fanAvatarFallback: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fanInitials: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  fanTextCol: {
    flex: 1,
  },
  fanEyebrow: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 9,
    letterSpacing: 0.8,
    color: '#999999',
  },
  fanName: {
    fontFamily: RECAP_FONTS.bodySemiBold,
    fontSize: 14,
    color: '#141414',
    marginTop: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  footerIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    opacity: 0.85,
  },
  footerText: {
    fontFamily: RECAP_FONTS.bodySemiBold,
    fontSize: 10,
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.82)',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  colorDotSelected: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.15 }],
  },
});

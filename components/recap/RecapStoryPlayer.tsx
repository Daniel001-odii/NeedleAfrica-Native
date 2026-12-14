import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  SharedValue,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import {
  ArrowLeft,
  ArrowRight,
  ExportCurve,
  RotateLeft,
  VolumeHigh,
  VolumeSlash,
} from 'iconsax-react-native';
import { RECAP_FONTS } from '../../constants/recapFonts';
import { RECAP_SLIDE_THEMES } from '../../constants/recapThemes';
import { RecapSlideId, YearlyRecapPayload } from '../../types/recap';
import { AnimatedRecapCanvas } from './AnimatedRecapCanvas';
import { RecapSlideTransition } from './RecapSlideTransition';
import { RecapInteractionProvider } from './RecapInteractionContext';
import { IntroSlide } from './slides/IntroSlide';
import { DaysCreatingSlide } from './slides/DaysCreatingSlide';
import { CraftVolumeSlide } from './slides/CraftVolumeSlide';
import { RevenueSlide } from './slides/RevenueSlide';
import { PeakSeasonSlide } from './slides/PeakSeasonSlide';
import { SignatureStylesSlide } from './slides/SignatureStylesSlide';
import { NewClientsSlide } from './slides/NewClientsSlide';
import { VipClientsSlide } from './slides/VipClientsSlide';
import { StorefrontSpotlightSlide } from './slides/StorefrontSpotlightSlide';
import { PersonaRankSlide } from './slides/PersonaRankSlide';
import { SummaryPosterSlide } from './slides/SummaryPosterSlide';
import { EmptyRecapCard } from './slides/EmptyRecapCard';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SLIDE_DURATION_MS = 6800;
const APP_ICON = require('../../assets/app-icon.png');
const RECAP_SOUNDTRACK = require('../../assets/sounds/166._One_Republic_-_Good_Life_(mp3.pm).mp3');

interface RecapStoryPlayerProps {
  recap: YearlyRecapPayload;
  onClose: () => void;
  onTrackShare: (slideId: string) => Promise<void> | void;
}

function expandRecapSlides(rawSlides: RecapSlideId[], recap: YearlyRecapPayload): RecapSlideId[] {
  if (!recap.eligible) return ['intro'];

  const expanded: RecapSlideId[] = [];
  const pushUnique = (slideId: RecapSlideId) => {
    if (!expanded.includes(slideId)) {
      expanded.push(slideId);
    }
  };

  for (const id of rawSlides) {
    if (id === 'intro') {
      pushUnique('intro');
      pushUnique('days_creating');
      continue;
    }

    if (id === 'revenue' && recap.craft.ordersCreated >= 1 && !rawSlides.includes('peak_season')) {
      pushUnique('revenue');
      pushUnique('peak_season');
      continue;
    }

    if (id === 'vip_clients') {
      pushUnique('new_clients');
      pushUnique('vip_clients');
      continue;
    }

    pushUnique(id);
  }

  // Ensure core story-arc slides are present even on older cached snapshots
  const tailSlides: RecapSlideId[] = ['new_clients', 'vip_clients', 'storefront_spotlight', 'persona_rank', 'summary_poster'];
  const summaryIdx = expanded.indexOf('persona_rank');
  if (summaryIdx === -1) {
    for (const s of tailSlides) pushUnique(s);
  } else {
    for (const s of ['new_clients', 'vip_clients', 'storefront_spotlight'] as RecapSlideId[]) {
      if (!expanded.includes(s)) {
        expanded.splice(expanded.indexOf('persona_rank'), 0, s);
      }
    }
  }

  return expanded.length > 0 ? expanded : ['intro'];
}

export const RecapStoryPlayer: React.FC<RecapStoryPlayerProps> = ({
  recap,
  onClose,
  onTrackShare,
}) => {
  const insets = useSafeAreaInsets();
  const slides = useMemo(() => expandRecapSlides(recap.slides, recap), [recap]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const [isCapturing, setIsCapturing] = useState(false);
  const audioPlayer = useAudioPlayer(RECAP_SOUNDTRACK);
  const [hideAmounts, setHideAmounts] = useState(false);
  const [showGestureHint, setShowGestureHint] = useState(true);

  const slideProgress = useSharedValue(0);
  const activeBarProgress = useSharedValue(0);
  const dismissY = useSharedValue(0);
  const holdScale = useSharedValue(1);
  const hintOpacity = useSharedValue(1);
  const panStartProgress = useSharedValue(0);
  const lastInteractionAtRef = useRef(0);
  const viewShotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);

  const activeSlideId = slides[currentIndex] || 'intro';
  const activeTheme = RECAP_SLIDE_THEMES[activeSlideId];
  const isIntroSlide = activeSlideId === 'intro';
  const isFinalSlide = currentIndex === slides.length - 1;

  useEffect(() => {
    const timer = setTimeout(() => {
      hintOpacity.value = withTiming(0, { duration: 600 }, (done) => {
        if (done) runOnJS(setShowGestureHint)(false);
      });
    }, 3200);
    return () => clearTimeout(timer);
  }, [hintOpacity]);

  useEffect(() => {
    holdScale.value = withSpring(isPaused ? 0.985 : 1, {
      damping: 20,
      stiffness: 260,
    });
  }, [isPaused, holdScale]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
      setCurrentIndex(clamped);
      activeBarProgress.value = 0;
      slideProgress.value = withTiming(clamped, {
        duration: 540,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });
    },
    [slides.length, activeBarProgress, slideProgress]
  );

  const goNext = useCallback(() => {
    if (currentIndex < slides.length - 1) {
      goToSlide(currentIndex + 1);
    } else {
      onClose();
    }
  }, [currentIndex, slides.length, goToSlide, onClose]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    } else {
      activeBarProgress.value = 0;
    }
  }, [currentIndex, goToSlide, activeBarProgress]);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    audioPlayer.loop = true;
    return () => {
      try {
        audioPlayer.pause();
      } catch {
        // Player may already be released on unmount
      }
    };
  }, [audioPlayer]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    try {
      audioPlayer.muted = isMuted;
      if (isMuted || isPaused || !isAppActive) {
        audioPlayer.pause();
      } else {
        audioPlayer.play();
      }
    } catch {
      // Ignore transient player state errors during mount/unmount
    }
  }, [audioPlayer, isMuted, isPaused, isAppActive]);

  useEffect(() => {
    if (!recap.eligible || isPaused || isCapturing || isFinalSlide) {
      cancelAnimation(activeBarProgress);
      return;
    }

    const remainingRatio = Math.max(0, 1 - activeBarProgress.value);
    const remainingMs = Math.max(250, remainingRatio * SLIDE_DURATION_MS);

    activeBarProgress.value = withTiming(
      1,
      { duration: remainingMs, easing: Easing.linear },
      (finished) => {
        if (finished) {
          runOnJS(goNext)();
        }
      }
    );

    return () => {
      cancelAnimation(activeBarProgress);
    };
  }, [currentIndex, isPaused, isCapturing, isFinalSlide, recap.eligible, activeBarProgress, goNext]);

  const handleShareSlide = useCallback(async () => {
    if (isCapturing || !viewShotRef.current) return;
    setIsCapturing(true);
    setIsPaused(true);

    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1.0,
        result: 'tmpfile',
      });

      setIsCapturing(false);
      setIsPaused(false);

      if (uri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(uri, {
          UTI: 'public.png',
          mimeType: 'image/png',
          dialogTitle: `Share your ${recap.year} NeedleX Unwrapped`,
        });
        await onTrackShare(activeSlideId);
      }
    } catch (error) {
      console.error('[RecapStoryPlayer] Share capture failed:', error);
      setIsCapturing(false);
      setIsPaused(false);
    }
  }, [isCapturing, recap.year, activeSlideId, onTrackShare]);

  const handleShowStyleOrders = useCallback(
    (styleName: string) => {
      onClose();
      setTimeout(() => {
        router.push({
          pathname: '/(tabs)/orders',
          params: { search: styleName },
        });
      }, 150);
    },
    [onClose]
  );

  const notifyInteraction = useCallback(() => {
    lastInteractionAtRef.current = Date.now();
    activeBarProgress.value = 0;
  }, [activeBarProgress]);

  const goToSummary = useCallback(() => {
    lastInteractionAtRef.current = Date.now();
    goToSlide(slides.length - 1);
  }, [goToSlide, slides.length]);

  const handleStoryTap = useCallback(
    (x: number) => {
      if (!recap.eligible) return;
      if (Date.now() - lastInteractionAtRef.current < 350) return;
      if (x < SCREEN_WIDTH * 0.3) {
        goPrev();
      } else if (!isFinalSlide) {
        goNext();
      }
    },
    [recap.eligible, isFinalSlide, goPrev, goNext]
  );

  const tapGesture = Gesture.Tap().onEnd((event) => {
    runOnJS(handleStoryTap)(event.x);
  });

  const holdGesture = Gesture.LongPress()
    .minDuration(160)
    .maxDistance(30)
    .onStart(() => {
      runOnJS(setIsPaused)(true);
    })
    .onFinalize(() => {
      runOnJS(setIsPaused)(false);
    });

  const horizontalPan = Gesture.Pan()
    .enabled(!isFinalSlide)
    .activeOffsetX([-18, 18])
    .failOffsetY([-15, 15])
    .onStart(() => {
      panStartProgress.value = slideProgress.value;
      runOnJS(setIsPaused)(true);
    })
    .onUpdate((event) => {
      if (!recap.eligible) return;
      const deltaSlides = -event.translationX / (SCREEN_WIDTH * 0.72);
      const next = Math.max(0, Math.min(slides.length - 1, panStartProgress.value + deltaSlides));
      slideProgress.value = next;
    })
    .onEnd((event) => {
      runOnJS(setIsPaused)(false);
      if (!recap.eligible) return;
      const projected = slideProgress.value + (-event.velocityX / SCREEN_WIDTH) * 0.2;
      const targetIndex = Math.max(0, Math.min(slides.length - 1, Math.round(projected)));
      runOnJS(goToSlide)(targetIndex);
    });

  const verticalDismissPan = Gesture.Pan()
    .activeOffsetY([18, 999])
    .failOffsetX([-20, 20])
    .onUpdate((event) => {
      if (event.translationY > 0) {
        dismissY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 120 || event.velocityY > 900) {
        dismissY.value = withTiming(SCREEN_HEIGHT, { duration: 240 }, (done) => {
          if (done) runOnJS(onClose)();
        });
      } else {
        dismissY.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const composedGesture = Gesture.Race(
    verticalDismissPan,
    horizontalPan,
    Gesture.Simultaneous(holdGesture, tapGesture)
  );

  const modalContainerStyle = useAnimatedStyle(() => {
    const dragScale = 1 - Math.min(0.1, (dismissY.value / SCREEN_HEIGHT) * 0.14);
    const radius = Math.min(32, dismissY.value * 0.25);
    return {
      transform: [{ translateY: dismissY.value }, { scale: dragScale * holdScale.value }],
      borderRadius: radius,
      overflow: 'hidden',
    };
  });

  const hintStyle = useAnimatedStyle(() => ({
    opacity: hintOpacity.value,
  }));

  const renderSlide = (slideId: RecapSlideId, index: number) => {
    const isActive = index === currentIndex;
    const theme = RECAP_SLIDE_THEMES[slideId];

    if (!recap.eligible) {
      return <EmptyRecapCard recap={recap} onClose={onClose} />;
    }

    switch (slideId) {
      case 'intro':
        return <IntroSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'days_creating':
        return <DaysCreatingSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'craft_volume':
        return <CraftVolumeSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'revenue':
        return (
          <RevenueSlide
            recap={recap}
            theme={theme}
            isActive={isActive}
            hideAmounts={hideAmounts}
            onToggleHideAmounts={() => setHideAmounts((prev) => !prev)}
            isCapturing={isCapturing}
          />
        );
      case 'peak_season':
        return <PeakSeasonSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'signature_styles':
        return (
          <SignatureStylesSlide
            recap={recap}
            theme={theme}
            isActive={isActive}
            onShowOrders={handleShowStyleOrders}
          />
        );
      case 'new_clients':
        return <NewClientsSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'vip_clients':
        return <VipClientsSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'storefront_spotlight':
        return <StorefrontSpotlightSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'persona_rank':
        return <PersonaRankSlide recap={recap} theme={theme} isActive={isActive} />;
      case 'summary_poster':
        return (
          <SummaryPosterSlide
            recap={recap}
            theme={theme}
            isActive={isActive}
            hideAmounts={hideAmounts}
            onToggleHideAmounts={() => setHideAmounts((prev) => !prev)}
            isCapturing={isCapturing}
            onSwipeToPrevStory={goPrev}
          />
        );
      default:
        return null;
    }
  };

  const chromeBtnBg = 'rgba(255, 255, 255, 0.22)';
  const barTrackColor = 'rgba(255, 255, 255, 0.34)';
  const barFillColor = '#FFFFFF';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent />

      <Animated.View style={[styles.root, modalContainerStyle]}>
        <RecapInteractionProvider value={{ notifyInteraction, goToSummary }}>
          <ViewShot
            ref={viewShotRef}
            style={styles.root}
            options={{ format: 'png', quality: 1.0, result: 'tmpfile' }}
          >
            <GestureDetector gesture={composedGesture}>
              <View style={styles.root}>
                <AnimatedRecapCanvas slides={slides} slideProgress={slideProgress} />

                <View style={styles.slidesStage}>
                  {slides.map((slideId, index) => (
                    <RecapSlideTransition
                      key={`${slideId}-${index}`}
                      index={index}
                      slideProgress={slideProgress}
                      isActive={index === currentIndex}
                    >
                      <View
                        style={[
                          styles.slideInner,
                          {
                            paddingTop: Math.max(insets.top + 68, 86),
                            paddingBottom: Math.max(insets.bottom + 84, 100),
                          },
                        ]}
                      >
                        {renderSlide(slideId, index)}
                      </View>
                    </RecapSlideTransition>
                  ))}
                </View>

                {isCapturing && activeSlideId !== 'summary_poster' && (
                  <View
                    style={[
                      styles.shareWatermark,
                      { bottom: Math.max(insets.bottom + 24, 34) },
                    ]}
                    pointerEvents="none"
                  >
                    <View style={styles.watermarkRow}>
                      <Image source={APP_ICON} style={styles.watermarkIcon} />
                      <View>
                        <Text style={styles.watermarkBrand}>
                          NeedleX Unwrapped &apos;{String(recap.year).slice(-2)}
                        </Text>
                        <Text style={styles.watermarkHandle}>
                          @{recap.designer.businessName} · app.needleafrica.com
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </GestureDetector>
          </ViewShot>
        </RecapInteractionProvider>

        {/* Top Chrome: Segmented Progress + Back / Brand or Music Pill / Mute */}
        {!isCapturing && (
          <View
            style={[
              styles.topChrome,
              {
                paddingTop: Math.max(insets.top + 10, Platform.OS === 'ios' ? 52 : 24),
                opacity: isPaused ? 0.35 : 1,
              },
            ]}
            pointerEvents="box-none"
          >
            {recap.eligible && (
              <View style={styles.progressRow}>
                {slides.map((sId, idx) => (
                  <ProgressSegment
                    key={`${sId}-${idx}`}
                    index={idx}
                    currentIndex={currentIndex}
                    activeBarProgress={activeBarProgress}
                    isFinalSlide={isFinalSlide}
                    trackColor={barTrackColor}
                    fillColor={barFillColor}
                  />
                ))}
              </View>
            )}

            <View style={styles.headerRow}>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                style={[styles.iconBtn, { backgroundColor: chromeBtnBg }]}
                accessibilityLabel="Close yearly recap"
              >
                <ArrowLeft size={18} color="#FFFFFF" variant="Bold" />
              </TouchableOpacity>

              <View style={styles.brandBadge}>
                <Image source={APP_ICON} style={styles.brandIcon} />
              </View>

              <TouchableOpacity
                onPress={() => setIsMuted((prev) => !prev)}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                style={[styles.iconBtn, { backgroundColor: chromeBtnBg }]}
                accessibilityLabel={isMuted ? 'Unmute recap audio' : 'Mute recap audio'}
              >
                {isMuted ? (
                  <VolumeSlash size={18} color="#FFFFFF" variant="Bold" />
                ) : (
                  <VolumeHigh size={18} color="#FFFFFF" variant="Bold" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Ephemeral Gesture Micro-Hint on Intro */}
        {!isCapturing && recap.eligible && showGestureHint && currentIndex === 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.hintContainer,
              { bottom: Math.max(insets.bottom + 84, 96) },
              hintStyle,
            ]}
          >
            <Text style={styles.hintText}>
              Tap edges to navigate · Hold to pause
            </Text>
          </Animated.View>
        )}

        {/* Bottom Action Bar */}
        {!isCapturing && recap.eligible && (
          <View
            style={[
              styles.bottomChrome,
              {
                paddingBottom: Math.max(insets.bottom + 18, 28),
                opacity: isPaused ? 0.35 : 1,
              },
            ]}
            pointerEvents="box-none"
          >
            {isIntroSlide ? (
              <TouchableOpacity
                onPress={goNext}
                activeOpacity={0.88}
                style={styles.ctaPillBtn}
              >
                <Text style={styles.ctaPillText}>Let&apos;s get to it</Text>
                <ArrowRight size={17} color="#111111" variant="Linear" />
              </TouchableOpacity>
            ) : (
              <>
                {isFinalSlide && (
                  <TouchableOpacity
                    onPress={() => goToSlide(0)}
                    activeOpacity={0.85}
                    style={[styles.replayBtn, { backgroundColor: chromeBtnBg }]}
                    accessibilityLabel="Replay recap"
                  >
                    <RotateLeft size={18} color="#FFFFFF" variant="Bold" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={handleShareSlide}
                  activeOpacity={0.88}
                  disabled={isCapturing}
                  style={styles.ctaPillBtn}
                >
                  {isCapturing ? (
                    <ActivityIndicator size="small" color="#111111" />
                  ) : (
                    <>
                      <ExportCurve size={17} color="#111111" variant="Bold" />
                      <Text style={styles.ctaPillText}>Share this story</Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </Animated.View>
    </View>
  );
};

interface ProgressSegmentProps {
  index: number;
  currentIndex: number;
  activeBarProgress: SharedValue<number>;
  isFinalSlide: boolean;
  trackColor: string;
  fillColor: string;
}

const ProgressSegment: React.FC<ProgressSegmentProps> = ({
  index,
  currentIndex,
  activeBarProgress,
  isFinalSlide,
  trackColor,
  fillColor,
}) => {
  const isCurrent = index === currentIndex;

  const fillStyle = useAnimatedStyle(() => {
    let pct = 0;
    if (index < currentIndex) {
      pct = 1;
    } else if (index === currentIndex) {
      pct = isFinalSlide ? 1 : activeBarProgress.value;
    }
    return {
      width: `${Math.min(100, Math.max(0, pct * 100))}%`,
    };
  });

  return (
    <View
      style={[
        styles.progressTrack,
        isCurrent ? styles.progressTrackActive : styles.progressTrackIdle,
        { backgroundColor: trackColor },
      ]}
    >
      <Animated.View style={[styles.progressFill, { backgroundColor: fillColor }, fillStyle]} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  slidesStage: {
    flex: 1,
  },
  slideInner: {
    flex: 1,
    paddingHorizontal: 22,
  },
  topChrome: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    zIndex: 30,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginBottom: 14,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressTrackActive: {
    flex: 2.6,
  },
  progressTrackIdle: {
    flex: 1,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandIcon: {
    width: 34,
    height: 34,
  },
  hintContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 25,
  },
  hintText: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 0.3,
  },
  bottomChrome: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    zIndex: 30,
  },
  ctaPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  ctaPillText: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 14,
    color: '#111111',
  },
  replayBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareWatermark: {
    position: 'absolute',
    left: 24,
    right: 24,
    zIndex: 40,
  },
  watermarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  watermarkIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  watermarkBrand: {
    fontFamily: RECAP_FONTS.displayBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  watermarkHandle: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 1,
  },
});

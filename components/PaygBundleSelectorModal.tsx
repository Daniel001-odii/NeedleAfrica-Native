import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Linking,
  Dimensions,
  Animated,
  PanResponder,
  ImageBackground,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Flash, ArrowLeft, Crown, ArrowDown2, ArrowUp2 } from 'iconsax-react-native';
import { paygService, PaygBundle, VerifyPaygResponse } from '../services/paygService';
import { useAuth } from '../contexts/AuthContext';
import Toast from 'react-native-toast-message';

interface PaygBundleSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (result: VerifyPaygResponse) => void;
}

export const PaygBundleSelectorModal: React.FC<PaygBundleSelectorModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;
  const { refreshUser } = useAuth();

  const [bundles, setBundles] = useState<PaygBundle[]>([]);
  const [selectedBundleId, setSelectedBundleId] = useState<string>('growth');
  const [loadingBundles, setLoadingBundles] = useState<boolean>(true);
  const [isInitializing, setIsInitializing] = useState<boolean>(false);
  const [showIncludedPerks, setShowIncludedPerks] = useState<boolean>(true);

  // In-modal checkout state
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutRef, setCheckoutRef] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [hasTriggeredVerify, setHasTriggeredVerify] = useState<boolean>(false);

  // Animation controller: 0 = bundle selection, 1 = Paystack checkout
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Swipe-down pan gesture for smooth dismiss on header
  const panY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 12,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 80 || gestureState.vy > 0.8) {
          handleModalClose();
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 4,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    if (visible) {
      panY.setValue(0);
      loadBundles();
      resetToPlans(false);
    }
  }, [visible]);

  const resetToPlans = (animated = true) => {
    setHasTriggeredVerify(false);
    setIsVerifying(false);
    if (animated) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }).start(() => {
        setCheckoutUrl(null);
        setCheckoutRef(null);
      });
    } else {
      slideAnim.setValue(0);
      setCheckoutUrl(null);
      setCheckoutRef(null);
    }
  };

  const handleModalClose = () => {
    resetToPlans(false);
    onClose();
  };

  const loadBundles = async () => {
    try {
      setLoadingBundles(true);
      const data = await paygService.getBundles();
      setBundles(data);
      const popular = data.find((b) => b.isPopular) || data[0];
      if (popular) {
        setSelectedBundleId(popular.bundleId);
      }
    } catch (error) {
      console.error('[PAYG Modal] Failed to load bundles:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load bundles. Please try again.',
      });
    } finally {
      setLoadingBundles(false);
    }
  };

  const selectedBundle = bundles.find((b) => b.bundleId === selectedBundleId);

  const handleStartPayment = async () => {
    if (!selectedBundle) return;

    try {
      setIsInitializing(true);
      const res = await paygService.initialize(selectedBundle.bundleId);
      setCheckoutUrl(res.authorizationUrl);
      setCheckoutRef(res.reference);
      setHasTriggeredVerify(false);

      // Smooth slide transition into the Paystack checkout view inside the same modal
      Animated.spring(slideAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } catch (error: any) {
      console.error('[PAYG Modal] Checkout initialization failed:', error);
      Toast.show({
        type: 'error',
        text1: 'Checkout Error',
        text2: error?.message || 'Unable to start Paystack checkout',
      });
    } finally {
      setIsInitializing(false);
    }
  };

  const handleVerify = async (ref: string) => {
    if (hasTriggeredVerify) return;
    setHasTriggeredVerify(true);
    setIsVerifying(true);

    try {
      const result = await paygService.verify(ref);
      if (result.status === 'success') {
        try {
          await refreshUser();
        } catch (err) {
          console.warn('[PAYG Modal] Failed to refresh user profile:', err);
        }

        Toast.show({
          type: 'success',
          text1: 'Payment Successful! 🎉',
          text2: `Your ${result.bundleName || 'bundle'} credits are now active!`,
        });
        handleModalClose();
        onSuccess?.(result);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Payment Failed',
          text2: 'The transaction could not be confirmed.',
        });
        resetToPlans(true);
      }
    } catch (error: any) {
      console.error('[PAYG Modal] Verification error:', error);
      Toast.show({
        type: 'error',
        text1: 'Verification Error',
        text2: error?.message || 'Could not verify payment',
      });
      resetToPlans(true);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleNavigationStateChange = (navState: WebViewNavigation) => {
    const { url } = navState;

    if (
      url.includes('payg/verify') ||
      url.includes('standard.paystack.co/close') ||
      url.includes('trxref=') ||
      url.includes('reference=')
    ) {
      const urlParams = new URLSearchParams(url.split('?')[1] || '');
      const detectedRef =
        urlParams.get('reference') || urlParams.get('trxref') || checkoutRef;

      if (detectedRef) {
        handleVerify(detectedRef);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet" // Natively swipeable to close
      onRequestClose={handleModalClose}
    >
      <Animated.View
        style={[
          styles.root,
          {
            transform: [{ translateY: panY }],
          },
        ]}
      >
        {/* Top Drag Handle Indicator */}
        <View style={styles.topDragContainer} {...panResponder.panHandlers}>
          <View style={styles.dragPillHandle} />
        </View>

        {/* Animated Horizontal Track holding both views */}
        <Animated.View
          style={[
            styles.sliderTrack,
            {
              width: screenWidth * 2,
              transform: [
                {
                  translateX: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -screenWidth],
                  }),
                },
              ],
            },
          ]}
        >
          {/* ========================================================================= */}
          {/* VIEW 1: BUNDLE SELECTION (Dark OLED Theme matching Subscription Modal) */}
          {/* ========================================================================= */}
          <View style={{ width: screenWidth, flex: 1, backgroundColor: '#0D0D10' }}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              bounces={false}
              contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 160 }]}
            >
              {/* 1. TOP HEADER WITH IMAGE FADE & NEON RIBBON */}
              <View style={styles.topHeaderWrapper}>
                <ImageBackground
                  source={require('../assets/images/tailor_auth_bg.png')}
                  style={styles.headerImageBg}
                  resizeMode="cover"
                >
                  {/* Smooth Fade Gradient directly into dark body */}
                  <LinearGradient
                    colors={[
                      'rgba(13, 13, 16, 0.1)',
                      'rgba(13, 13, 16, 0.6)',
                      '#0D0D10',
                    ]}
                    locations={[0, 0.5, 1.0]}
                    style={StyleSheet.absoluteFill}
                  />

                  <View style={[styles.headerOverlayContent, { paddingTop: Math.max(insets.top, 14) }]}>
                    {/* Close Button top-right */}
                    <View style={styles.topActionRow}>
                      <TouchableOpacity
                        onPress={handleModalClose}
                        activeOpacity={0.7}
                        style={styles.closeBtn}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      >
                        <View style={styles.closeIconCircle}>
                          <Text style={styles.closeIconText}>✕</Text>
                        </View>
                      </TouchableOpacity>
                    </View>

                    {/* Hero Headline & Artistic Neon Ribbon */}
                    <View style={styles.heroRow}>
                      <View style={styles.discountTextContainer}>
                        <Text style={styles.discountHugeText}>PAYG</Text>
                        <Text style={styles.discountHugeText}>flex</Text>
                      </View>

                      {/* Fluid Neon Ribbon Vector */}
                      <View style={styles.ribbonWrapper} pointerEvents="none">
                        <Svg width={135} height={95} viewBox="0 0 135 95" fill="none">
                          <Path
                            d="M15 65C30 20 65 8 90 15C118 24 125 68 98 78C68 88 58 35 82 24C102 14 128 38 132 52"
                            stroke="#FF5678"
                            strokeWidth={5.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </Svg>
                      </View>
                    </View>

                    {/* Title & Hook */}
                    <Text style={styles.heroTitleText}>
                      Top up extra creation capacity!
                    </Text>
                    <Text style={styles.heroSubtitleText}>
                      Credits never expire & roll over. Use whenever you exceed your free tier limits.
                    </Text>

                    {/* Expandable "What's included ⌵" Button */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setShowIncludedPerks((prev) => !prev)}
                      style={styles.whatsIncludedButton}
                    >
                      <Text style={styles.whatsIncludedText}>What's included</Text>
                      {showIncludedPerks ? (
                        <ArrowUp2 size={13} color="#A1A1AA" />
                      ) : (
                        <ArrowDown2 size={13} color="#A1A1AA" />
                      )}
                    </TouchableOpacity>

                    {/* 2 Bento Feature Cards (Side-by-Side) */}
                    {showIncludedPerks && (
                      <View style={styles.bentoContainer}>
                        <View style={styles.bentoCard}>
                          <View style={styles.bentoIconBox}>
                            <Flash size={18} color="#FF5678" variant="Bold" />
                          </View>
                          <Text style={styles.bentoTitleText}>Never Expire</Text>
                          <Text style={styles.bentoDescText}>
                            Purchased credits roll over forever until you create new items.
                          </Text>
                        </View>

                        <View style={styles.bentoCard}>
                          <View style={styles.bentoIconBox}>
                            <Crown size={18} color="#FF5678" variant="Bold" />
                          </View>
                          <Text style={styles.bentoTitleText}>Instant Boost</Text>
                          <Text style={styles.bentoDescText}>
                            Extra orders, customers, and invoice capacity activated instantly.
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                </ImageBackground>
              </View>

              {/* 2. PLANS SELECTION STACK (Dark themed cards with radio buttons) */}
              <View style={styles.plansSection}>
                {loadingBundles ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FF5678" />
                    <Text style={styles.loadingText}>Loading capacity packages...</Text>
                  </View>
                ) : (
                  <View style={styles.planCardsStack}>
                    {bundles.map((bundle) => {
                      const isSelected = bundle.bundleId === selectedBundleId;

                      return (
                        <View key={bundle.id || bundle.bundleId} style={styles.cardOuterWrapper}>
                          {bundle.isPopular && (
                            <View style={styles.discountFloatingPill}>
                              <Text style={styles.discountPillText}>🔥 BEST OFFER</Text>
                            </View>
                          )}

                          <TouchableOpacity
                            activeOpacity={0.88}
                            onPress={() => setSelectedBundleId(bundle.bundleId)}
                            style={[
                              styles.planRowCard,
                              isSelected ? styles.planRowCardSelected : styles.planRowCardUnselected,
                              bundle.isPopular && styles.planRowCardPopularSpacing,
                            ]}
                          >
                            {/* Left Radio Circle */}
                            <View
                              style={[
                                styles.radioOuter,
                                isSelected ? styles.radioOuterSelected : styles.radioOuterUnselected,
                              ]}
                            >
                              {isSelected && <View style={styles.radioInnerDot} />}
                            </View>

                            {/* Middle Info */}
                            <View style={styles.planInfoContainer}>
                              <Text style={styles.planTitleText}>
                                {bundle.name} ({bundle.orders} orders)
                              </Text>
                              <Text style={styles.planSubtitleText}>
                                +{bundle.customers} Customers  •  +{bundle.orders} Orders  •  +{bundle.invoices} Invoices
                                {bundle.templates > 0 ? `  •  +${bundle.templates} Templates` : ''}
                                {bundle.catalogue > 0 ? `  •  +${bundle.catalogue} Catalog` : ''}
                              </Text>
                            </View>

                            {/* Right Price */}
                            <View style={styles.priceContainer}>
                              <Text style={styles.priceMainText}>
                                ₦{bundle.price.toLocaleString()}
                              </Text>
                              <Text style={styles.priceUnitText}>one-time</Text>
                            </View>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                )}

                {/* 3. HORIZONTALLY SCROLLABLE CUSTOMER FEEDBACK CARDS */}
                <View style={styles.feedbackSection}>
                  <Text style={styles.feedbackSectionTitle}>Loved by active tailors</Text>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.feedbackScrollContainer}
                    decelerationRate="fast"
                    snapToInterval={280 + 12}
                  >
                    {/* Card 1 */}
                    <View style={styles.feedbackCard}>
                      <Text style={styles.starRatingText}>★★★★★</Text>
                      <Text style={styles.feedbackCardHeadline}>"Perfect for peak season!"</Text>
                      <Text style={styles.feedbackCardBody}>
                        I didn't want a full monthly subscription yet, so buying the 20 orders capacity bundle was a lifesaver during festive rush!
                      </Text>
                      <Text style={styles.feedbackCardAuthor}>— Tobi S., Ibadan</Text>
                    </View>

                    {/* Card 2 */}
                    <View style={styles.feedbackCard}>
                      <Text style={styles.starRatingText}>★★★★★</Text>
                      <Text style={styles.feedbackCardHeadline}>"Credits roll over smoothly"</Text>
                      <Text style={styles.feedbackCardBody}>
                        Credits stayed active and rolled over to the next month just like promised. Super convenient and affordable for small workshops.
                      </Text>
                      <Text style={styles.feedbackCardAuthor}>— Chidinma K., Lagos</Text>
                    </View>

                    {/* Card 3 */}
                    <View style={styles.feedbackCard}>
                      <Text style={styles.starRatingText}>★★★★★</Text>
                      <Text style={styles.feedbackCardHeadline}>"Instant activation on payment"</Text>
                      <Text style={styles.feedbackCardBody}>
                        As soon as the Paystack payment confirmed, my order limit increased immediately. No waiting, no customer support hassle.
                      </Text>
                      <Text style={styles.feedbackCardAuthor}>— Dauda M., Kano</Text>
                    </View>
                  </ScrollView>
                </View>

                {/* Legal Note */}
                <Text style={styles.legalDisclaimerText}>
                  Credits are added immediately upon payment confirmation. Capacity never expires and is consumed only when new items are created. No recurring charges or surprise fees.
                </Text>
              </View>
            </ScrollView>

            {/* 4. FLOATING ACTION BUTTON */}
            <View style={[styles.floatingFooter, { paddingBottom: Math.max(insets.bottom, 16) + 6 }]}>
              {/* Gradient mask to softly fade content scrolling underneath */}
              <LinearGradient
                colors={['rgba(13, 13, 16, 0.0)', 'rgba(13, 13, 16, 0.85)', '#0D0D10', '#0D0D10']}
                locations={[0, 0.25, 0.6, 1.0]}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />

              {/* High-Contrast Floating Action Button */}
              <TouchableOpacity
                activeOpacity={0.88}
                disabled={!selectedBundle || isInitializing || loadingBundles}
                onPress={handleStartPayment}
                style={[
                  styles.floatingBuyButton,
                  (!selectedBundle || isInitializing || loadingBundles) && styles.floatingBuyButtonDisabled,
                ]}
              >
                {isInitializing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.floatingBuyButtonText}>
                    Top Up with Paystack
                  </Text>
                )}
              </TouchableOpacity>

              {/* Payment Methods Info */}
              <Text style={styles.paymentMethodsText}>
                PAY VIA CARDS • BANK TRANSFER • USSD
              </Text>

              {/* Terms of Service and Privacy Policy */}
              <View style={styles.legalLinksRow}>
                <TouchableOpacity onPress={() => Linking.openURL('https://needleafrica.com/privacy-policy')}>
                  <Text style={styles.legalLinkItem}>Terms of Service</Text>
                </TouchableOpacity>
                <Text style={styles.legalLinkDivider}>•</Text>
                <TouchableOpacity onPress={() => Linking.openURL('https://needleafrica.com/privacy-policy')}>
                  <Text style={styles.legalLinkItem}>Privacy Policy</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* ========================================================================= */}
          {/* VIEW 2: IN-MODAL PAYSTACK CHECKOUT (Smooth Animated Slide) */}
          {/* ========================================================================= */}
          <View style={{ width: screenWidth, flex: 1, backgroundColor: '#FFFFFF' }}>
            {/* Checkout Top Bar */}
            <View style={[styles.checkoutHeader, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
              <TouchableOpacity
                onPress={() => resetToPlans(true)}
                activeOpacity={0.7}
                style={styles.backButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <ArrowLeft size={22} color="#18181B" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleModalClose}
                activeOpacity={0.7}
                style={styles.checkoutCloseBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View style={styles.checkoutCloseCircle}>
                  <Text style={styles.checkoutCloseIconText}>✕</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Checkout Body / WebView */}
            <View style={[styles.webviewWrapper, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
              <View style={styles.webviewInner}>
                {isVerifying ? (
                  <View style={styles.verifyingContainer}>
                    <ActivityIndicator size="large" color="#FF5678" />
                    <Text style={styles.verifyingTitleText}>Confirming payment...</Text>
                    <Text style={styles.verifyingSubtitleText}>
                      Adding your credits to your workspace.
                    </Text>
                  </View>
                ) : checkoutUrl ? (
                  <WebView
                    source={{ uri: checkoutUrl }}
                    onNavigationStateChange={handleNavigationStateChange}
                    startInLoadingState
                    renderLoading={() => (
                      <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color="#FF5678" />
                        <Text style={styles.loadingConnectingText}>
                          Connecting to Paystack...
                        </Text>
                      </View>
                    )}
                    style={styles.webview}
                  />
                ) : (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#FF5678" />
                  </View>
                )}
              </View>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D0D10', // Deep OLED Dark background
    position: 'relative',
    overflow: 'hidden',
  },
  topDragContainer: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    position: 'absolute',
    top: 0,
    zIndex: 20,
  },
  dragPillHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  sliderTrack: {
    flex: 1,
    flexDirection: 'row',
  },
  scrollContent: {
    flexGrow: 1,
  },
  topHeaderWrapper: {
    width: '100%',
    overflow: 'hidden',
  },
  headerImageBg: {
    width: '100%',
    minHeight: 310,
  },
  headerOverlayContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
    marginBottom: 6,
  },
  closeBtn: {
    padding: 4,
  },
  closeIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  closeIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    position: 'relative',
  },
  discountTextContainer: {
    zIndex: 2,
  },
  discountHugeText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FF5678', // High energy theme pink
    letterSpacing: -1.5,
    lineHeight: 48,
  },
  ribbonWrapper: {
    position: 'absolute',
    right: 0,
    top: -10,
    opacity: 0.9,
  },
  heroTitleText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 28,
    marginTop: 8,
  },
  heroSubtitleText: {
    fontSize: 13,
    color: '#A1A1AA',
    lineHeight: 19,
    marginTop: 4,
    paddingRight: 10,
  },
  whatsIncludedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 14,
  },
  whatsIncludedText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#A1A1AA',
    marginRight: 6,
  },
  bentoContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
    width: '100%',
  },
  bentoCard: {
    flex: 1,
    backgroundColor: 'rgba(24, 24, 27, 0.88)',
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  bentoIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 86, 120, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  bentoTitleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  bentoDescText: {
    fontSize: 11,
    color: '#A1A1AA',
    lineHeight: 15,
    marginTop: 4,
  },
  plansSection: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#A1A1AA',
    fontSize: 13,
    marginTop: 10,
  },
  planCardsStack: {
    paddingTop: 6,
  },
  cardOuterWrapper: {
    position: 'relative',
    marginTop: 10,
  },
  planRowCard: {
    backgroundColor: '#18181B', // Dark zinc card
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planRowCardSelected: {
    borderWidth: 2,
    borderColor: '#FF5678', // Needle theme pink highlight border
    backgroundColor: '#1E171B',
  },
  planRowCardUnselected: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
  },
  planRowCardPopularSpacing: {
    paddingTop: 16,
  },
  discountFloatingPill: {
    position: 'absolute',
    top: -9,
    right: 18,
    zIndex: 10,
    backgroundColor: '#C026D3', // Magenta / Purple discount badge
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E879F9',
  },
  discountPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderWidth: 2,
    borderColor: '#FF5678',
  },
  radioOuterUnselected: {
    borderWidth: 2,
    borderColor: '#52525B',
  },
  radioInnerDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#FF5678',
  },
  planInfoContainer: {
    flex: 1,
    marginLeft: 14,
    paddingRight: 8,
  },
  planTitleText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '700',
    lineHeight: 20,
  },
  planSubtitleText: {
    color: '#A1A1AA',
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceMainText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  priceUnitText: {
    color: '#71717A',
    fontSize: 10,
    marginTop: 1,
  },
  feedbackSection: {
    marginTop: 20,
  },
  feedbackSectionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#A1A1AA',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  feedbackScrollContainer: {
    paddingRight: 20,
    gap: 12,
  },
  feedbackCard: {
    width: 280,
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  starRatingText: {
    color: '#22C55E',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  feedbackCardHeadline: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
    marginTop: 5,
  },
  feedbackCardBody: {
    color: '#A1A1AA',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  feedbackCardAuthor: {
    color: '#71717A',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 8,
  },
  legalDisclaimerText: {
    color: '#71717A',
    fontSize: 10.5,
    textAlign: 'center',
    marginTop: 18,
    paddingHorizontal: 8,
    lineHeight: 15,
  },
  floatingFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 24,
    alignItems: 'center',
  },
  floatingBuyButton: {
    width: '100%',
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FF5678', // Bold Theme Pink Button
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF5678',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  floatingBuyButtonDisabled: {
    backgroundColor: '#52525B',
    shadowOpacity: 0,
  },
  floatingBuyButtonText: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '800',
  },
  paymentMethodsText: {
    color: '#71717A',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  legalLinksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  legalLinkItem: {
    color: '#71717A',
    fontSize: 11,
    textDecorationLine: 'underline',
  },
  legalLinkDivider: {
    color: '#52525B',
    fontSize: 11,
  },
  checkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F5',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutCloseBtn: {
    padding: 6,
  },
  checkoutCloseCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutCloseIconText: {
    color: '#18181B',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  webviewWrapper: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  webviewInner: {
    flex: 1,
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4E4E7',
  },
  webview: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingConnectingText: {
    color: '#71717A',
    fontSize: 12,
    marginTop: 8,
  },
  verifyingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  verifyingTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
    marginTop: 16,
    textAlign: 'center',
  },
  verifyingSubtitleText: {
    fontSize: 12,
    color: '#71717A',
    marginTop: 4,
    textAlign: 'center',
  },
});

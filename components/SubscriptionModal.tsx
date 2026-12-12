import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  StyleSheet,
  Linking,
  Platform,
  ImageBackground,
  PanResponder,
  Animated,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Flash, Crown, MagicStar, ArrowDown2, ArrowUp2 } from 'iconsax-react-native';
import { useRevenueCat } from '../hooks/useRevenueCat';
import { revenueCatService } from '../services/RevenueCatService';
import { PurchasesPackage, PACKAGE_TYPE } from 'react-native-purchases';
import { PaygBundleSelectorModal } from './PaygBundleSelectorModal';
import Toast from 'react-native-toast-message';

interface SubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;

  const {
    isPro,
    isLoading,
    purchasePackage,
    restorePurchases,
    showManageSubscriptions,
    subscriptionStatus,
  } = useRevenueCat();

  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selectedPlanType, setSelectedPlanType] = useState<'MONTHLY' | 'YEARLY'>('YEARLY');
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [showPaygModal, setShowPaygModal] = useState(false);
  const [showIncludedPerks, setShowIncludedPerks] = useState(true);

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
          onClose();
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
      loadPackages();
    }
  }, [visible]);

  useEffect(() => {
    if (visible && isPro && subscriptionStatus?.planType) {
      const planType = subscriptionStatus.planType.toUpperCase();
      if (planType === 'MONTHLY' || planType === 'YEARLY') {
        setSelectedPlanType(planType as 'MONTHLY' | 'YEARLY');
      }
    }
  }, [visible, isPro, subscriptionStatus]);

  const loadPackages = async () => {
    try {
      setLoadingPackages(true);
      const offerings = await revenueCatService.getOfferings();
      if (offerings?.current) {
        setPackages(offerings.current.availablePackages);
      }
    } catch (error) {
      console.error('[SubscriptionModal] Failed to load packages:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load subscription options',
      });
    } finally {
      setLoadingPackages(false);
    }
  };

  const isYearlyPkg = (pkg: PurchasesPackage) =>
    pkg.packageType === PACKAGE_TYPE.ANNUAL ||
    pkg.identifier.toLowerCase().includes('yearly') ||
    pkg.identifier.toLowerCase().includes('annual');

  const isMonthlyPkg = (pkg: PurchasesPackage) =>
    pkg.packageType === PACKAGE_TYPE.MONTHLY ||
    pkg.identifier.toLowerCase().includes('monthly');

  const yearlyPackage = packages.find(isYearlyPkg);
  const monthlyPackage = packages.find(isMonthlyPkg);

  const activePackage = selectedPlanType === 'YEARLY' ? (yearlyPackage || monthlyPackage) : (monthlyPackage || yearlyPackage);

  const handlePurchase = async () => {
    if (isPro) {
      try {
        await showManageSubscriptions();
      } catch (error) {
        console.error('Failed to show manage subscriptions:', error);
        Toast.show({
          type: 'info',
          text1: 'Manage Subscription',
          text2: 'If you subscribed via bank transfer, please contact support to manage your plan.',
        });
      }
      return;
    }

    if (!activePackage) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please select a plan' });
      return;
    }

    try {
      await purchasePackage(activePackage.identifier);
      Toast.show({ type: 'success', text1: 'Success! 🎉', text2: 'You are now a Pro subscriber' });
      onSuccess?.();
      onClose();
    } catch (error) {
      const errorMessage = (error as any)?.message || 'Purchase failed';
      if (errorMessage !== 'Purchase was cancelled') {
        Toast.show({ type: 'error', text1: 'Purchase Failed', text2: errorMessage });
      }
    }
  };

  const handleRestore = async () => {
    try {
      await restorePurchases();
      Toast.show({ type: 'success', text1: 'Success!', text2: 'Your purchases have been restored' });
      onSuccess?.();
      onClose();
    } catch (error) {
      const errorMessage = (error as any)?.message || 'Restore failed';
      Toast.show({ type: 'error', text1: 'Restore Failed', text2: errorMessage });
    }
  };

  if (!visible) return null;

  return (
    <>
      <Modal
        visible={visible && !showPaygModal}
        animationType="slide"
        presentationStyle="pageSheet" // Natively swipeable to close on iOS
        onRequestClose={onClose}
      >
        <Animated.View
          style={[
            styles.root,
            {
              transform: [{ translateY: panY }],
            },
          ]}
        >
          {/* Top Drag Indicator for Swipe-Down Close */}
          <View style={styles.topDragContainer} {...panResponder.panHandlers}>
            <View style={styles.dragPillHandle} />
          </View>

          {/* Main Scrollable Content */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 160 }]}
          >
            {/* ========================================================================= */}
            {/* 1. TOP HEADER WITH IMAGE FADE & NEON RIBBON */}
            {/* ========================================================================= */}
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
                      onPress={onClose}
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
                      <Text style={styles.discountHugeText}>55%</Text>
                      <Text style={styles.discountHugeText}>off</Text>
                    </View>

                    {/* Fluid Neon Ribbon Vector matching inspiration screen */}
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
                    Start from only ₦690 / week!
                  </Text>
                  <Text style={styles.heroSubtitleText}>
                    Get yearly access at a discounted price, don't miss your chance to upgrade now!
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
                          <Crown size={18} color="#FF5678" variant="Bold" />
                        </View>
                        <Text style={styles.bentoTitleText}>Unlimited Everything</Text>
                        <Text style={styles.bentoDescText}>
                          Orders, customers, invoices & templates with zero caps.
                        </Text>
                      </View>

                      <View style={styles.bentoCard}>
                        <View style={styles.bentoIconBox}>
                          <MagicStar size={18} color="#FF5678" variant="Bold" />
                        </View>
                        <Text style={styles.bentoTitleText}>AI Labs & Storefront</Text>
                        <Text style={styles.bentoDescText}>
                          3D outfit try-on & your own published online lookbook.
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              </ImageBackground>
            </View>

            {/* ========================================================================= */}
            {/* 2. PLANS SELECTION STACK (Dark themed, cards with radio buttons) */}
            {/* ========================================================================= */}
            <View style={styles.plansSection}>
              {loadingPackages ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#FF5678" />
                  <Text style={styles.loadingText}>Loading premium plans...</Text>
                </View>
              ) : (
                <View style={styles.planCardsStack}>
                  {/* OPTION 1: 1-MONTH PRO (MONTHLY) */}
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={() => setSelectedPlanType('MONTHLY')}
                    style={[
                      styles.planRowCard,
                      selectedPlanType === 'MONTHLY' ? styles.planRowCardSelected : styles.planRowCardUnselected,
                    ]}
                  >
                    {/* Left Radio Circle */}
                    <View
                      style={[
                        styles.radioOuter,
                        selectedPlanType === 'MONTHLY' ? styles.radioOuterSelected : styles.radioOuterUnselected,
                      ]}
                    >
                      {selectedPlanType === 'MONTHLY' && <View style={styles.radioInnerDot} />}
                    </View>

                    {/* Middle Info */}
                    <View style={styles.planInfoContainer}>
                      <Text style={styles.planTitleText}>1-month Pro</Text>
                      <Text style={styles.planSubtitleText}>
                        Explore and get started · Cancel anytime
                      </Text>
                    </View>

                    {/* Right Price */}
                    <View style={styles.priceContainer}>
                      <Text style={styles.priceMainText}>
                        {monthlyPackage ? monthlyPackage.product.priceString : '₦3,500'}
                      </Text>
                      <Text style={styles.priceUnitText}>per month</Text>
                    </View>
                  </TouchableOpacity>

                  {/* OPTION 2: 12-MONTH PRO (YEARLY - HIGHLIGHTED / BEST VALUE) */}
                  <View style={styles.popularPlanWrapper}>
                    {/* Floating Save 55% Badge */}
                    <View style={styles.discountFloatingPill}>
                      <Text style={styles.discountPillText}>Save 55%</Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.88}
                      onPress={() => setSelectedPlanType('YEARLY')}
                      style={[
                        styles.planRowCard,
                        selectedPlanType === 'YEARLY' ? styles.planRowCardSelected : styles.planRowCardUnselected,
                      ]}
                    >
                      {/* Left Radio Circle */}
                      <View
                        style={[
                          styles.radioOuter,
                          selectedPlanType === 'YEARLY' ? styles.radioOuterSelected : styles.radioOuterUnselected,
                        ]}
                      >
                        {selectedPlanType === 'YEARLY' && <View style={styles.radioInnerDot} />}
                      </View>

                      {/* Middle Info */}
                      <View style={styles.planInfoContainer}>
                        <Text style={styles.planTitleText}>12-month Pro</Text>
                        <Text style={styles.planSubtitleText}>
                          Transform your brand · 7-Day Free Trial
                        </Text>
                      </View>

                      {/* Right Price */}
                      <View style={styles.priceContainer}>
                        <Text style={styles.priceMainText}>
                          {yearlyPackage ? yearlyPackage.product.priceString : '₦30,000'}
                        </Text>
                        <Text style={styles.priceStrikethroughText}>₦66,000</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Current Active Plan Notice for Pro users */}
              {isPro && (
                <View style={styles.activeProNotice}>
                  <Text style={styles.activeProNoticeTitle}>
                    You are currently on the {subscriptionStatus?.planType === 'yearly' ? 'Yearly' : 'Monthly'} Pro plan
                  </Text>
                  {subscriptionStatus?.expiryDate && (
                    <Text style={styles.activeProNoticeSubtitle}>
                      Renews on {subscriptionStatus.expiryDate.toLocaleDateString()}
                    </Text>
                  )}
                </View>
              )}

              {/* ========================================================================= */}
              {/* 3. HORIZONTALLY SCROLLABLE CUSTOMER FEEDBACK CARDS (No truncation) */}
              {/* ========================================================================= */}
              <View style={styles.feedbackSection}>
                <Text style={styles.feedbackSectionTitle}>Loved by fashion brands</Text>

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
                    <Text style={styles.feedbackCardHeadline}>"Best tailoring app in Nigeria!"</Text>
                    <Text style={styles.feedbackCardBody}>
                      Client measurement tracking and invoices saved me hours every week. The professional PDF receipts make clients take my business seriously.
                    </Text>
                    <Text style={styles.feedbackCardAuthor}>— Amaka O., Luxury Couture (Lagos)</Text>
                  </View>

                  {/* Card 2 */}
                  <View style={styles.feedbackCard}>
                    <Text style={styles.starRatingText}>★★★★★</Text>
                    <Text style={styles.feedbackCardHeadline}>"Showroom doubled my orders"</Text>
                    <Text style={styles.feedbackCardBody}>
                      The digital lookbook link makes it super easy to share styles on WhatsApp and Instagram. Inquiries converted into paid orders quickly.
                    </Text>
                    <Text style={styles.feedbackCardAuthor}>— Ibrahim S., Signature Bespoke (Abuja)</Text>
                  </View>

                  {/* Card 3 */}
                  <View style={styles.feedbackCard}>
                    <Text style={styles.starRatingText}>★★★★★</Text>
                    <Text style={styles.feedbackCardHeadline}>"Never losing measurements again"</Text>
                    <Text style={styles.feedbackCardBody}>
                      The offline syncing and organized customer profiles mean I can work anywhere without fear of missing client notes or deadlines.
                    </Text>
                    <Text style={styles.feedbackCardAuthor}>— Blessing D., Port Harcourt</Text>
                  </View>
                </ScrollView>
              </View>

              {/* Legal Disclaimer & Terms */}
              <Text style={styles.legalDisclaimerText}>
                {selectedPlanType === 'YEARLY'
                  ? `Your subscription begins after the 7-day trial. Cancel at least 24 hours before the trial ends in your ${
                      Platform.OS === 'android' ? 'Google Play' : 'App Store'
                    } Subscription settings to avoid being charged. Billed annually.`
                  : 'Subscription automatically renews monthly unless canceled at least 24 hours before the period ends.'}
              </Text>
            </View>
          </ScrollView>

          {/* ========================================================================= */}
          {/* 4. FLOATING ACTION BUTTON (Pinned above bottom safe area) */}
          {/* ========================================================================= */}
          <View style={[styles.floatingFooter, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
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
              disabled={isLoading || (!activePackage && !isPro)}
              onPress={handlePurchase}
              style={[
                styles.floatingBuyButton,
                (isLoading || (!activePackage && !isPro)) && styles.floatingBuyButtonDisabled,
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.floatingBuyButtonText}>
                  {isPro
                    ? 'Manage Subscription'
                    : selectedPlanType === 'YEARLY'
                    ? 'Start 7-Day Free Trial'
                    : 'Get Pro Plan'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Secondary PAYG Capacity Top-up Link */}
            {!isPro && (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowPaygModal(true)}
                style={styles.paygLinkTouch}
              >
                <Flash size={13} color="#FF5678" variant="Bold" />
                <Text style={styles.paygLinkBaseText}>
                  Need only extra capacity?{' '}
                  <Text style={styles.paygLinkHighlightText}>Top up with PAYG (from ₦499)</Text>
                </Text>
              </TouchableOpacity>
            )}

            {/* Restore Purchases / Legal Links */}
            <View style={styles.legalLinksRow}>
              <TouchableOpacity onPress={handleRestore}>
                <Text style={styles.legalLinkItem}>Restore Purchases</Text>
              </TouchableOpacity>
              <Text style={styles.legalLinkDivider}>•</Text>
              <TouchableOpacity onPress={() => Linking.openURL('https://needleafrica.com/privacy-policy')}>
                <Text style={styles.legalLinkItem}>Terms of Service & Privacy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </Modal>

      {/* Payg Bundle Selector Modal */}
      <PaygBundleSelectorModal
        visible={showPaygModal}
        onClose={() => setShowPaygModal(false)}
        onSuccess={() => {
          setShowPaygModal(false);
          onSuccess?.();
          onClose();
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D0D10', // Deep OLED Dark background
    position: 'relative',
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
  popularPlanWrapper: {
    position: 'relative',
    marginTop: 12,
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
    fontSize: 11.5,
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
  priceStrikethroughText: {
    color: '#71717A',
    fontSize: 10.5,
    textDecorationLine: 'line-through',
    marginTop: 1,
  },
  activeProNotice: {
    backgroundColor: '#18181B',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
  },
  activeProNoticeTitle: {
    color: '#FBBF24',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  activeProNoticeSubtitle: {
    color: '#A1A1AA',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 3,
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
  paygLinkTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 4,
  },
  paygLinkBaseText: {
    color: '#D4D4D8',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
  },
  paygLinkHighlightText: {
    color: '#FF5678',
    fontWeight: '700',
    textDecorationLine: 'underline',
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
});

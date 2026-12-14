import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Box1 } from 'iconsax-react-native';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { RecapSlideTheme, formatRecapCurrency } from '../../../constants/recapThemes';
import { YearlyRecapPayload } from '../../../types/recap';
import { useRecapInteraction } from '../RecapInteractionContext';

interface SignatureStylesSlideProps {
  recap: YearlyRecapPayload;
  theme: RecapSlideTheme;
  isActive: boolean;
  onShowOrders?: (styleName: string) => void;
}

export const SignatureStylesSlide: React.FC<SignatureStylesSlideProps> = ({
  recap,
  theme,
  isActive,
  onShowOrders,
}) => {
  const { notifyInteraction } = useRecapInteraction();
  const topStyle = recap.styles.topStyles[0];
  const styleName = topStyle?.name || 'Bespoke Piece';
  const count = topStyle?.count ?? recap.craft.ordersCreated;
  const currency = recap.designer.currency || 'NGN';
  const unitPrice = topStyle?.unitPrice;
  const totalValue = topStyle?.totalValue;
  const imageUri = topStyle?.sampleImage || recap.finance.biggestOrder?.imageUrl;

  const handlePressOrders = () => {
    notifyInteraction();
    onShowOrders?.(styleName);
  };

  return (
    <View style={styles.container}>
      <Animated.View
        key={isActive ? 'sig-card-active' : 'sig-card'}
        entering={FadeInUp.delay(90).duration(460)}
        style={[styles.card, { backgroundColor: theme.cardBg }]}
      >
        <View style={styles.imageCol}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.styleImg} resizeMode="cover" />
          ) : (
            <View style={[styles.styleImgFallback, { backgroundColor: theme.cardSurfaceAlt }]}>
              <Text style={styles.fallbackInitials}>
                {styleName.slice(0, 2).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.metaCol}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Name:</Text>
            <Text style={styles.metaValue}>
              {styleName}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Price:</Text>
            <Text style={styles.metaValue}>
              {unitPrice && unitPrice > 0 ? formatRecapCurrency(unitPrice, currency) : 'Bespoke'}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Total Orders Item:</Text>
            <Text style={styles.metaValue}>{count}</Text>
          </View>

          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Total Value Sold:</Text>
            <Text style={styles.metaValue}>
              {totalValue && totalValue > 0 ? formatRecapCurrency(totalValue, currency) : '—'}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handlePressOrders}
            activeOpacity={0.85}
            style={styles.showOrdersBtn}
          >
            <Text style={styles.showOrdersText}>Show orders</Text>
            <Box1 size={14} color="#111111" variant="Bold" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(180).duration(450)}
        style={styles.editorialBlock}
      >
        <Text style={styles.headline}>
          Apparently, people couldn&apos;t get enough of...
        </Text>
        <Text style={styles.subtitle}>
          You made this one <Text style={styles.boldCount}>{count} times</Text>. Looks like we found a customer favourite! This was your most-requested style of {recap.year}.
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 14,
    gap: 18,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 24,
    padding: 14,
    gap: 14,
    minHeight: 210,
    maxHeight: 276,
  },
  imageCol: {
    flex: 0.95,
    borderRadius: 16,
    overflow: 'hidden',
    maxHeight: 248,
  },
  styleImg: {
    width: '100%',
    height: '100%',
    minHeight: 180,
    maxHeight: 248,
  },
  styleImgFallback: {
    flex: 1,
    minHeight: 180,
    maxHeight: 248,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackInitials: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 36,
    color: 'rgba(255,255,255,0.7)',
  },
  metaCol: {
    flex: 1.05,
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 8,
  },
  metaItem: {
    gap: 1,
  },
  metaLabel: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.62)',
  },
  metaValue: {
    fontFamily: RECAP_FONTS.bodySemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  showOrdersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  showOrdersText: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 12,
    color: '#111111',
  },
  editorialBlock: {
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
    color: 'rgba(255,255,255,0.88)',
  },
  boldCount: {
    fontFamily: RECAP_FONTS.bodyBold,
    color: '#FFFFFF',
  },
});

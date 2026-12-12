import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { RECAP_FONTS } from '../../../constants/recapFonts';
import { YearlyRecapPayload } from '../../../types/recap';

interface EmptyRecapCardProps {
  recap: YearlyRecapPayload;
  onClose: () => void;
}

export const EmptyRecapCard: React.FC<EmptyRecapCardProps> = ({ recap, onClose }) => {
  const nextYear = recap.year + 1;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          Your {nextYear} story starts with one stitch.
        </Text>
        <Text style={styles.subtitle}>
          Log your orders, client measurements, and bespoke invoices on NeedleX so next year&apos;s
          Wrapped captures every milestone of {recap.designer.businessName}.
        </Text>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          onClose();
          setTimeout(() => router.push('/(tabs)/orders/new'), 150);
        }}
        style={styles.cta}
      >
        <Text style={styles.ctaText}>Record Your First Order</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 40,
    lineHeight: 46,
    color: '#FFFFFF',
    marginBottom: 14,
  },
  subtitle: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 16,
    lineHeight: 24,
    color: '#F9C4D0',
  },
  cta: {
    height: 54,
    borderRadius: 999,
    backgroundColor: '#FF5678',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});

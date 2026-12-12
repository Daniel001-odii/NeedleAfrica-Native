import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useFonts } from 'expo-font';
import { usePostHog } from 'posthog-react-native';
import { RecapStoryPlayer } from '../components/recap/RecapStoryPlayer';
import { RECAP_FONT_MAP, RECAP_FONTS } from '../constants/recapFonts';
import { useYearlyRecap } from '../hooks/useYearlyRecap';

export default function YearlyRecapScreen() {
  const { source } = useLocalSearchParams<{ source?: string }>();
  const posthog = usePostHog();
  const [fontsLoaded] = useFonts(RECAP_FONT_MAP);
  const {
    snapshot,
    activeYear,
    isSeasonEnabled,
    isLoading,
    markSeen,
    trackShare,
    reload,
  } = useYearlyRecap();

  useEffect(() => {
    if (!isLoading && !isSeasonEnabled) {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(tabs)');
      }
      return;
    }
    posthog?.capture('yearly_recap_opened', {
      year: activeYear,
      source: source || 'direct',
    });
    markSeen();
  }, [activeYear, source, posthog, markSeen, isLoading, isSeasonEnabled]);

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  if ((isLoading && !snapshot) || !fontsLoaded) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#FF5678" />
        <Text style={styles.loaderText}>Stitching your {activeYear} Wrapped...</Text>
      </View>
    );
  }

  if (!snapshot) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.errorTitle}>Couldn&apos;t load your recap yet</Text>
        <Text style={styles.errorSub}>Check your connection and try again.</Text>
        <View style={styles.errorActions}>
          <TouchableOpacity onPress={reload} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <RecapStoryPlayer
      recap={snapshot}
      onClose={handleClose}
      onTrackShare={trackShare}
    />
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    backgroundColor: '#18030A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  loaderText: {
    fontFamily: RECAP_FONTS.bodySemiBold,
    fontSize: 15,
    color: '#F9C4D0',
    marginTop: 16,
  },
  errorTitle: {
    fontFamily: RECAP_FONTS.display,
    fontSize: 24,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSub: {
    fontFamily: RECAP_FONTS.bodyMedium,
    fontSize: 14,
    color: '#F9C4D0',
    textAlign: 'center',
    marginBottom: 24,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 12,
  },
  retryBtn: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#FF5678',
  },
  retryText: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  closeBtn: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#2C0714',
  },
  closeText: {
    fontFamily: RECAP_FONTS.bodyBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});

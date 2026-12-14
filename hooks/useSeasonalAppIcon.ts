import { useCallback, useEffect, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import {
  getAppIconName,
  resetAppIcon,
  setAlternateAppIcon,
  supportsAlternateIcons,
  type AlternateAppIcons,
} from 'expo-alternate-app-icons';
import { getActiveSeasonalIcon } from '../constants/seasonalIcons';

/**
 * Automatically syncs the OS home-screen app icon with the active seasonal campaign
 * on launch and whenever the app returns to the foreground.
 */
export function useSeasonalAppIcon() {
  const isUpdatingRef = useRef(false);

  const syncSeasonalIcon = useCallback(async () => {
    if (Platform.OS === 'web' || !supportsAlternateIcons || isUpdatingRef.current) {
      return;
    }

    isUpdatingRef.current = true;
    try {
      const activeCampaign = getActiveSeasonalIcon(new Date());
      const targetIconName = (activeCampaign?.iconName ?? null) as AlternateAppIcons | null;
      const currentIconName = getAppIconName();

      if (currentIconName === targetIconName) {
        return;
      }

      if (targetIconName) {
        await setAlternateAppIcon(targetIconName);
      } else {
        await resetAppIcon();
      }
    } catch (error) {
      console.warn('[SeasonalAppIcon] Failed to switch app icon:', error);
    } finally {
      isUpdatingRef.current = false;
    }
  }, []);

  useEffect(() => {
    syncSeasonalIcon();

    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        syncSeasonalIcon();
      }
    });

    return () => {
      sub.remove();
    };
  }, [syncSeasonalIcon]);
}

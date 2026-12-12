import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useFeatureFlag, usePostHog } from 'posthog-react-native';
import { useAuth } from '../contexts/AuthContext';
import { RecapService } from '../services/RecapService';
import { CurrentRecapResponse, YearlyRecapPayload } from '../types/recap';

interface YearlyRecapContextValue {
  data: CurrentRecapResponse | null;
  snapshot: YearlyRecapPayload | null;
  activeYear: number;
  isSeasonEnabled: boolean;
  isEligible: boolean;
  hasSeen: boolean;
  shouldAutoLaunch: boolean;
  autoLaunchedThisSession: boolean;
  setAutoLaunchedThisSession: (val: boolean) => void;
  isLoading: boolean;
  reload: () => Promise<void>;
  markSeen: () => Promise<void>;
  trackShare: (slideId: string) => Promise<void>;
}

const YearlyRecapContext = createContext<YearlyRecapContextValue | undefined>(undefined);

const RECAP_FEATURE_FLAG_KEY = 'yearly_recap_enabled';

export const YearlyRecapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isNewUser } = useAuth();
  const posthog = usePostHog();
  const recapFlag = useFeatureFlag(RECAP_FEATURE_FLAG_KEY);

  const [data, setData] = useState<CurrentRecapResponse | null>(null);
  const [hasSeenLocally, setHasSeenLocally] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [autoLaunchedThisSession, setAutoLaunchedThisSession] = useState<boolean>(false);
  const [flagsReady, setFlagsReady] = useState<boolean>(() => recapFlag !== undefined);
  const [flagOverrideEnabled, setFlagOverrideEnabled] = useState<boolean>(() => recapFlag === true);

  useEffect(() => {
    if (!posthog) return;

    if (user?.email) {
      posthog.setPersonPropertiesForFlags({ email: user.email });
    }

    const unsubscribe = posthog.onFeatureFlags(() => {
      setFlagsReady(true);
      setFlagOverrideEnabled(posthog.isFeatureEnabled(RECAP_FEATURE_FLAG_KEY) === true);
    });

    if (recapFlag !== undefined) {
      setFlagsReady(true);
      setFlagOverrideEnabled(recapFlag === true);
    }

    return () => {
      unsubscribe?.();
    };
  }, [posthog, user?.email, recapFlag]);

  const isRecapFlagEnabled =
    recapFlag === true || flagOverrideEnabled || posthog?.isFeatureEnabled(RECAP_FEATURE_FLAG_KEY) === true;

  const loadRecap = useCallback(
    async (forceRefresh = false) => {
      if (!user?.id || isNewUser) {
        setData(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const cached = await RecapService.getCachedRecap(user.id);
        if (cached && !forceRefresh) {
          setData(cached);
          const localSeen = await RecapService.hasSeenLocally(user.id, cached.activeYear);
          setHasSeenLocally(localSeen || Boolean(cached.seenAt));
        }

        const fresh = await RecapService.fetchCurrentRecap(user.id, forceRefresh);
        if (fresh) {
          setData(fresh);
          const localSeen = await RecapService.hasSeenLocally(user.id, fresh.activeYear);
          setHasSeenLocally(localSeen || Boolean(fresh.seenAt));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id, isNewUser]
  );

  useEffect(() => {
    loadRecap(false);
  }, [loadRecap]);

  const markSeen = useCallback(async () => {
    if (!user?.id || !data?.activeYear) return;
    setHasSeenLocally(true);
    await RecapService.markSeen(user.id, data.activeYear);
    posthog?.capture('yearly_recap_seen', { year: data.activeYear });
  }, [user?.id, data?.activeYear, posthog]);

  const trackShare = useCallback(
    async (slideId: string) => {
      if (!data?.activeYear) return;
      posthog?.capture('yearly_recap_slide_shared', {
        year: data.activeYear,
        slide_id: slideId,
      });
      await RecapService.trackShare(data.activeYear);
    },
    [data?.activeYear, posthog]
  );

  const isSeasonEnabled = Boolean(data?.isSeasonActive) && isRecapFlagEnabled;
  const isEligible = Boolean(data?.snapshot?.eligible);
  const hasSeen = hasSeenLocally || Boolean(data?.seenAt);
  const shouldAutoLaunch =
    !isLoading && flagsReady && !isNewUser && isSeasonEnabled && isEligible && !hasSeen;

  const value = useMemo<YearlyRecapContextValue>(
    () => ({
      data,
      snapshot: data?.snapshot ?? null,
      activeYear: data?.activeYear ?? new Date().getFullYear(),
      isSeasonEnabled,
      isEligible,
      hasSeen,
      shouldAutoLaunch,
      autoLaunchedThisSession,
      setAutoLaunchedThisSession,
      isLoading,
      reload: () => loadRecap(true),
      markSeen,
      trackShare,
    }),
    [
      data,
      isSeasonEnabled,
      isEligible,
      hasSeen,
      shouldAutoLaunch,
      autoLaunchedThisSession,
      isLoading,
      loadRecap,
      markSeen,
      trackShare,
    ]
  );

  return React.createElement(YearlyRecapContext.Provider, { value }, children);
};

export function useYearlyRecap(): YearlyRecapContextValue {
  const ctx = useContext(YearlyRecapContext);
  if (!ctx) {
    throw new Error('useYearlyRecap must be used within a YearlyRecapProvider');
  }
  return ctx;
}

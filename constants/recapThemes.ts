import { RecapSlideId } from '../types/recap';

export interface RecapSlideTheme {
  id: RecapSlideId;
  bgBase: string;
  bgOverlayOpacity: number;
  threadBold: string;
  threadFine: string;
  cardBg: string;
  cardSurfaceAlt: string;
  cardBorder: string;
  accent: string;
  watermarkColor: string;
  textPrimary: string;
  textSecondary: string;
  pillBg: string;
  pillText: string;
  isLight: boolean;
}

export const RECAP_SLIDE_THEMES: Record<RecapSlideId, RecapSlideTheme> = {
  intro: {
    id: 'intro',
    bgBase: '#2A0812',
    bgOverlayOpacity: 0.25,
    threadBold: '#FF5678',
    threadFine: '#FDB022',
    cardBg: '#3D0C1D',
    cardSurfaceAlt: '#4F1227',
    cardBorder: '#691A35',
    accent: '#FF5678',
    watermarkColor: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#FFFFFF',
    textSecondary: '#F9C4D0',
    pillBg: '#FFFFFF',
    pillText: '#141414',
    isLight: false,
  },
  days_creating: {
    id: 'days_creating',
    bgBase: '#F03D64',
    bgOverlayOpacity: 0.22,
    threadBold: '#FFFFFF',
    threadFine: '#FFE6EC',
    cardBg: '#FFFFFF',
    cardSurfaceAlt: '#B01E40',
    cardBorder: 'rgba(255, 255, 255, 0.28)',
    accent: '#9E1432',
    watermarkColor: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.9)',
    pillBg: '#FFFFFF',
    pillText: '#9E1432',
    isLight: false,
  },
  craft_volume: {
    id: 'craft_volume',
    bgBase: '#1E6BE3',
    bgOverlayOpacity: 0.24,
    threadBold: '#FFFFFF',
    threadFine: '#B3E8FF',
    cardBg: '#FFFFFF',
    cardSurfaceAlt: '#0D3885',
    cardBorder: 'rgba(255, 255, 255, 0.25)',
    accent: '#0D3885',
    watermarkColor: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.9)',
    pillBg: '#FFFFFF',
    pillText: '#0D3885',
    isLight: false,
  },
  revenue: {
    id: 'revenue',
    bgBase: '#F58A07',
    bgOverlayOpacity: 0.24,
    threadBold: '#FFFFFF',
    threadFine: '#FFE6A7',
    cardBg: '#B85E00',
    cardSurfaceAlt: '#8F4700',
    cardBorder: 'rgba(255, 255, 255, 0.28)',
    accent: '#FFFFFF',
    watermarkColor: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.92)',
    pillBg: '#FFFFFF',
    pillText: '#1A1100',
    isLight: false,
  },
  peak_season: {
    id: 'peak_season',
    bgBase: '#110B0C',
    bgOverlayOpacity: 0.35,
    threadBold: '#FDB022',
    threadFine: '#FF5678',
    cardBg: '#221719',
    cardSurfaceAlt: '#332225',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    accent: '#FDB022',
    watermarkColor: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.85)',
    pillBg: '#FFFFFF',
    pillText: '#110B0C',
    isLight: false,
  },
  signature_styles: {
    id: 'signature_styles',
    bgBase: '#117A37',
    bgOverlayOpacity: 0.24,
    threadBold: '#A7F3D0',
    threadFine: '#FFFFFF',
    cardBg: '#092B15',
    cardSurfaceAlt: '#0D3D1E',
    cardBorder: 'rgba(255, 255, 255, 0.15)',
    accent: '#4ADE80',
    watermarkColor: 'rgba(255, 255, 255, 0.12)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.88)',
    pillBg: '#FFFFFF',
    pillText: '#092B15',
    isLight: false,
  },
  new_clients: {
    id: 'new_clients',
    bgBase: '#7B1FA2',
    bgOverlayOpacity: 0.25,
    threadBold: '#F0ABFC',
    threadFine: '#FFFFFF',
    cardBg: '#420A5C',
    cardSurfaceAlt: '#561075',
    cardBorder: 'rgba(255, 255, 255, 0.18)',
    accent: '#F0ABFC',
    watermarkColor: 'rgba(255, 255, 255, 0.14)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.9)',
    pillBg: '#420A5C',
    pillText: '#FFFFFF',
    isLight: false,
  },
  vip_clients: {
    id: 'vip_clients',
    bgBase: '#24060D',
    bgOverlayOpacity: 0.26,
    threadBold: '#FF5678',
    threadFine: '#FDB022',
    cardBg: '#3A0B17',
    cardSurfaceAlt: '#4F1121',
    cardBorder: 'rgba(255, 255, 255, 0.2)',
    accent: '#FF5678',
    watermarkColor: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.85)',
    pillBg: '#FFFFFF',
    pillText: '#24060D',
    isLight: false,
  },
  storefront_spotlight: {
    id: 'storefront_spotlight',
    bgBase: '#F03D64',
    bgOverlayOpacity: 0.22,
    threadBold: '#FFFFFF',
    threadFine: '#FFE6EC',
    cardBg: '#FFFFFF',
    cardSurfaceAlt: '#24060D',
    cardBorder: 'rgba(255, 255, 255, 0.25)',
    accent: '#24060D',
    watermarkColor: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.9)',
    pillBg: '#FFFFFF',
    pillText: '#24060D',
    isLight: false,
  },
  persona_rank: {
    id: 'persona_rank',
    bgBase: '#F58A07',
    bgOverlayOpacity: 0.24,
    threadBold: '#FFFFFF',
    threadFine: '#FFE6A7',
    cardBg: '#B85E00',
    cardSurfaceAlt: '#8F4700',
    cardBorder: 'rgba(255, 255, 255, 0.25)',
    accent: '#FFFFFF',
    watermarkColor: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.92)',
    pillBg: '#FFFFFF',
    pillText: '#1A1100',
    isLight: false,
  },
  summary_poster: {
    id: 'summary_poster',
    bgBase: '#21050C',
    bgOverlayOpacity: 0.22,
    threadBold: '#FF5678',
    threadFine: '#FDB022',
    cardBg: '#F03D64',
    cardSurfaceAlt: '#360414',
    cardBorder: 'rgba(255, 255, 255, 0.2)',
    accent: '#F03D64',
    watermarkColor: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.88)',
    pillBg: '#FFFFFF',
    pillText: '#141414',
    isLight: false,
  },
};

export type SummaryPosterColorKey = 'green' | 'orange' | 'pink' | 'blue';

export interface SummaryPosterThemeOption {
  key: SummaryPosterColorKey;
  dotColor: string;
  gradientColors: [string, string, string];
  accentText: string;
  texture: 'tie_dye_green' | 'geo_orange' | 'adire_burgundy' | 'geo_blue';
}

export const SUMMARY_POSTER_THEMES: Record<SummaryPosterColorKey, SummaryPosterThemeOption> = {
  green: {
    key: 'green',
    dotColor: '#117A37',
    gradientColors: ['#FFFFFF', '#74C792', '#117A37'],
    accentText: '#117A37',
    texture: 'tie_dye_green',
  },
  orange: {
    key: 'orange',
    dotColor: '#F58A07',
    gradientColors: ['#FFFFFF', '#FFBE6B', '#F58A07'],
    accentText: '#D97706',
    texture: 'geo_orange',
  },
  pink: {
    key: 'pink',
    dotColor: '#F03D64',
    gradientColors: ['#FFFFFF', '#FF9CB2', '#F03D64'],
    accentText: '#F03D64',
    texture: 'adire_burgundy',
  },
  blue: {
    key: 'blue',
    dotColor: '#1E6BE3',
    gradientColors: ['#FFFFFF', '#87B5FF', '#1E6BE3'],
    accentText: '#1E6BE3',
    texture: 'geo_blue',
  },
};

export const formatRecapCurrency = (amount: number, currency = 'NGN') => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}`;
  }
};

export const formatCompactRecapCurrency = (amount: number, currency = 'NGN') => {
  const symbol = currency === 'NGN' ? '₦' : currency === 'USD' ? '$' : currency === 'GBP' ? '£' : `${currency} `;
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${symbol}${val}M`;
  }
  if (amount >= 100_000) {
    const val = Math.round(amount / 1_000);
    return `${symbol}${val}K`;
  }
  return formatRecapCurrency(amount, currency);
};

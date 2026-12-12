export type RecapSlideId =
  | 'intro'
  | 'days_creating'
  | 'craft_volume'
  | 'revenue'
  | 'peak_season'
  | 'signature_styles'
  | 'new_clients'
  | 'vip_clients'
  | 'storefront_spotlight'
  | 'persona_rank'
  | 'summary_poster';

export type AtelierPersonaKey =
  | 'couture_speedster'
  | 'detty_december_mogul'
  | 'precision_architect'
  | 'digital_runway_star'
  | 'loyalists_favorite'
  | 'rising_atelier';

export interface RecapPersona {
  key: AtelierPersonaKey;
  title: string;
  tagline: string;
  badgeLabel: string;
}

export interface RecapStyleItem {
  rank: number;
  name: string;
  count: number;
  sampleImage: string | null;
  unitPrice?: number;
  totalValue?: number;
}

export interface RecapMonthlyPoint {
  monthIndex: number;
  monthLabel: string;
  orderCount: number;
  revenue: number;
}

export interface YearlyRecapPayload {
  year: number;
  eligible: boolean;
  slides: RecapSlideId[];
  designer: {
    userId: string;
    firstName: string;
    businessName: string;
    profilePicture: string | null;
    currency: string;
    country: string | null;
    city: string | null;
    memberSinceYear: number;
    daysOnPlatform: number;
  };
  craft: {
    ordersCreated: number;
    ordersDelivered: number;
    ordersInProgress?: number;
    completionRate: number;
    measurementsLogged: number;
    invoicesCreated: number;
  };
  finance: {
    totalRevenue: number;
    totalBooked: number;
    totalInvoiced: number;
    avgOrderValue: number;
    biggestOrder: {
      styleName: string;
      amount: number;
      monthLabel: string;
      imageUrl: string | null;
    } | null;
  };
  rhythm: {
    busiestMonth: {
      monthIndex: number;
      monthName: string;
      orderCount: number;
      revenue: number;
    } | null;
    busiestDayOfWeek: {
      dayName: string;
      orderCount: number;
    } | null;
    avgTurnaroundDays: number | null;
    fastestTurnaroundDays: number | null;
    monthlySeries: RecapMonthlyPoint[];
  };
  styles: {
    topStyles: RecapStyleItem[];
    uniqueStylesCount: number;
  };
  clients: {
    newClientsAdded: number;
    activeClientsCount: number;
    repeatClientsCount: number;
    repeatRate: number;
    vipClient: {
      firstName: string;
      fullName?: string;
      profilePicture?: string | null;
      orderCount: number;
      spend: number;
    } | null;
  };
  storefront: {
    catalogEnabled: boolean;
    catalogViews: number;
    catalogItemViews: number;
    storefrontRequestsCount: number;
    instantBidsWon: number;
    topCatalogItem: {
      name: string;
      views: number;
      imageUrl: string | null;
      price: number | null;
    } | null;
  };
  ranking: {
    topPercentile: number;
    rankLabel: string;
    scopeLabel: string;
  };
  persona: RecapPersona;
  referralsActivated: number;
  computedAt: string;
}

export interface CurrentRecapResponse {
  activeYear: number;
  isSeasonActive: boolean;
  snapshot: YearlyRecapPayload | null;
  seenAt: string | null;
  shareCount: number;
}

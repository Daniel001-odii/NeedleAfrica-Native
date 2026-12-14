export interface SeasonalIconCampaign {
  /** Unique identifier for analytics/logging */
  id: string;
  /** PascalCase name registered in app.json under expo-alternate-app-icons */
  iconName: string;
  /** Return true when this seasonal icon should be active for the given local date */
  isActive: (date: Date) => boolean;
}

/**
 * Ordered list of seasonal/event app icon campaigns.
 * First matching campaign wins; if none match, the app resets to its default icon.
 *
 * To add a new campaign:
 * 1. Add the 1024x1024 PNG in `assets/icons/` and register it under `expo-alternate-app-icons` in `app.json`.
 * 2. Append a new entry here with its `iconName` and `isActive` schedule.
 */
export const SEASONAL_APP_ICONS: SeasonalIconCampaign[] = [
  {
    id: 'christmas',
    iconName: 'Christmas',
    // Active throughout December (11) and January (0); reverts in February (1).
    isActive: (date: Date) => {
      const month = date.getMonth();
      return month === 11 || month === 0;
    },
  },
];

export function getActiveSeasonalIcon(date: Date = new Date()): SeasonalIconCampaign | null {
  for (const campaign of SEASONAL_APP_ICONS) {
    if (campaign.isActive(date)) {
      return campaign;
    }
  }
  return null;
}

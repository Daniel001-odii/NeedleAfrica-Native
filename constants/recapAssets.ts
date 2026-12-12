import { ImageSourcePropType } from 'react-native';
import { RecapSlideId } from '../types/recap';

export const RECAP_BG_ASSETS: Record<RecapSlideId, ImageSourcePropType> = {
  intro: require('../assets/recap/bg_adire_burgundy.webp'),
  days_creating: require('../assets/recap/bg_xo_pink.webp'),
  craft_volume: require('../assets/recap/bg_geo_blue.webp'),
  revenue: require('../assets/recap/bg_geo_orange.webp'),
  peak_season: require('../assets/recap/bg_stripe_dark.webp'),
  signature_styles: require('../assets/recap/bg_tie_dye_green.webp'),
  new_clients: require('../assets/recap/bg_spiral_purple.webp'),
  vip_clients: require('../assets/recap/bg_stripe_dark.webp'),
  storefront_spotlight: require('../assets/recap/bg_xo_pink.webp'),
  persona_rank: require('../assets/recap/bg_geo_orange.webp'),
  summary_poster: require('../assets/recap/bg_adire_burgundy.webp'),
};

export const RECAP_FG_ASSETS = {
  giftBox: require('../assets/recap/fg_gift_box.webp'),
  calendar: require('../assets/recap/fg_calendar.webp'),
  clothingRack: require('../assets/recap/fg_clothing_rack.webp'),
  coins: require('../assets/recap/fg_coins.webp'),
  nairaNotes: require('../assets/recap/fg_naira_notes.webp'),
  balloons: require('../assets/recap/fg_balloons.webp'),
  stars: require('../assets/recap/fg_stars.webp'),
} as const;

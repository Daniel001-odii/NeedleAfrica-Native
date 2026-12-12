import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';

export const RECAP_FONT_MAP = {
  'Recap-Display': BricolageGrotesque_800ExtraBold,
  'Recap-Display-Bold': BricolageGrotesque_700Bold,
  'Recap-Display-SemiBold': BricolageGrotesque_600SemiBold,
  'Recap-Body-Medium': Montserrat_500Medium,
  'Recap-Body-SemiBold': Montserrat_600SemiBold,
  'Recap-Body-Bold': Montserrat_700Bold,
};

export const RECAP_FONTS = {
  display: 'Recap-Display',
  displayBold: 'Recap-Display-Bold',
  displaySemiBold: 'Recap-Display-SemiBold',
  bodyMedium: 'Recap-Body-Medium',
  bodySemiBold: 'Recap-Body-SemiBold',
  bodyBold: 'Recap-Body-Bold',
} as const;

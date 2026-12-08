import { useColorScheme } from 'react-native';

/**
 * Couleurs des disques de compétition (25 kg rouge, 20 kg bleu, 15 kg jaune, 10 kg vert).
 * Chaque couleur a un seul sens dans l'appli :
 * bleu = action principale et protéines, jaune = repos et glucides,
 * rouge = hausse de charge et lipides, vert = série faite.
 */
export const PLATE = {
  red: '#D7263D',
  blue: '#1E5AA8',
  yellow: '#F2B90F',
  green: '#2E9E5B',
};

const light = {
  bg: '#F3F4F1',
  surface: '#FFFFFF',
  fill: '#E7E9E4',
  line: '#D9DBD5',
  ink: '#16181B',
  muted: '#646970',
  blueText: '#1E5AA8',
  redText: '#B81D31',
  greenText: '#23804A',
  onBlue: '#FFFFFF',
  /** Couleur des courbes (validée contre la surface). */
  chart: '#1E5AA8',
};

const dark: typeof light = {
  bg: '#1A1C1E',
  surface: '#25282B',
  fill: '#2F3336',
  line: '#383C40',
  ink: '#F1F2EE',
  muted: '#9BA1A7',
  blueText: '#7FA9E6',
  redText: '#F0697A',
  greenText: '#5CC78A',
  onBlue: '#FFFFFF',
  chart: '#6A98DD',
};

export type Palette = typeof light & typeof PLATE & { scheme: 'light' | 'dark' };

export function useColors(): Palette {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { ...(scheme === 'dark' ? dark : light), ...PLATE, scheme };
}

export const FONT = {
  numeral: 'BarlowCondensed_600SemiBold',
  display: 'BarlowCondensed_700Bold',
};

export const MACRO_COLOR = {
  protein: PLATE.blue,
  carbs: PLATE.yellow,
  fat: PLATE.red,
};

export const RADIUS = { group: 14, control: 10, pill: 999 };
export const SPACE = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

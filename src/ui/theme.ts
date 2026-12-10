import { useColorScheme } from 'react-native';

/**
 * Couleurs des disques de compétition (25 kg rouge, 20 kg bleu, 15 kg jaune, 10 kg vert).
 * Rouge = couleur de l'appli (actions, onglet actif, silhouettes animées) et lipides,
 * bleu = protéines, jaune = repos et glucides, vert = série faite.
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
  primary: '#D7263D',
  primaryText: '#B81D31',
  onPrimary: '#FFFFFF',
  /** Fond teinté pour les messages (hausse de charge…), avec primaryText dessus. */
  primaryTint: '#FBE4E7',
  redText: '#B81D31',
  greenText: '#23804A',
  /** Couleur des courbes (validée contre la surface). */
  chart: '#D7263D',
  /** Silhouettes animées : corps, membres du fond, charge, décor, câbles. */
  anim: { body: '#D7263D', back: '#EFA0AA', gear: '#2A2D31', frame: '#D9DBD5', cable: '#9AA0A6' },
};

const dark: typeof light = {
  bg: '#1A1C1E',
  surface: '#25282B',
  fill: '#2F3336',
  line: '#383C40',
  ink: '#F1F2EE',
  muted: '#9BA1A7',
  primary: '#D7263D',
  primaryText: '#F0697A',
  onPrimary: '#FFFFFF',
  primaryTint: '#45222A',
  redText: '#F0697A',
  greenText: '#5CC78A',
  chart: '#F0697A',
  anim: { body: '#E8475C', back: '#7A2A35', gear: '#C9CCD0', frame: '#3A3E42', cable: '#6E747A' },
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

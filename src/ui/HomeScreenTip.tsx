import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { Muted } from './kit';
import { RADIUS, SPACE, useColors } from './theme';

const KEY = 'muscu-astuce-ecran-accueil';

function shouldShow(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    const nav = window.navigator as Navigator & { standalone?: boolean };
    const installed = nav.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
    const phone = /iPhone|iPad|iPod|Android/i.test(nav.userAgent);
    return phone && !installed && window.localStorage.getItem(KEY) !== 'vu';
  } catch {
    return false;
  }
}

/** Sur le site, propose d'ajouter Muscu à l'écran d'accueil (icône d'appli, données mieux gardées). */
export function HomeScreenTip() {
  const c = useColors();
  const [visible, setVisible] = useState(shouldShow);
  if (!visible) return null;
  const ios = /iPhone|iPad|iPod/i.test(window.navigator.userAgent);
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: RADIUS.group, padding: SPACE.l, marginBottom: SPACE.xl, gap: SPACE.s }}>
      <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>Installe Muscu sur ton téléphone</Text>
      <Muted>
        {ios
          ? 'Dans Safari, touche Partager puis « Sur l’écran d’accueil ». Tu auras une icône comme une appli, et Safari gardera mieux tes données.'
          : 'Dans le menu du navigateur, choisis « Ajouter à l’écran d’accueil ». Tu auras une icône comme une appli.'}
      </Muted>
      <Pressable
        onPress={() => {
          try {
            window.localStorage.setItem(KEY, 'vu');
          } catch {
            // rien à faire
          }
          setVisible(false);
        }}
        accessibilityRole="button"
        hitSlop={8}>
        <Text style={{ color: c.primaryText, fontSize: 15, fontWeight: '600' }}>J’ai compris</Text>
      </Pressable>
    </View>
  );
}

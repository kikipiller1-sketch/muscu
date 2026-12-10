import { useEffect, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Une seule horloge pour toutes les animations à l'écran : ~30 images/s,
 * arrêtée dès qu'aucune animation n'est affichée.
 */
const listeners = new Set<() => void>();
let now = 0;
let frame: number | null = null;
let last = 0;

function tick(t: number) {
  if (t - last >= 33) {
    last = t;
    now = t;
    listeners.forEach((l) => l());
  }
  frame = listeners.size > 0 ? requestAnimationFrame(tick) : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (frame === null) frame = requestAnimationFrame(tick);
  return () => {
    listeners.delete(listener);
  };
}

const idle = () => () => {};
const snapshot = () => now;
const still = () => 0;

/** Temps courant en ms quand `running`, sinon 0 (et pas de rendu). */
export function useAnimTime(running: boolean): number {
  return useSyncExternalStore(running ? subscribe : idle, running ? snapshot : still, still);
}

/** Réglage « Réduire les animations » du téléphone ou de l'ordinateur. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduced(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

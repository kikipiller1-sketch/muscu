import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RADIUS, SPACE, useColors } from './theme';

/** Petit message de confirmation en bas de l'écran. */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const show = (m: string) => {
    setMessage(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 2200);
  };
  return { message, show };
}

export function Toast({ message }: { message: string | null }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom: insets.bottom + SPACE.l }]} accessibilityLiveRegion="polite">
      <View style={[styles.toast, { backgroundColor: c.ink }]}>
        <Text style={{ color: c.bg, fontSize: 15, fontWeight: '600' }}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: { paddingHorizontal: SPACE.l, paddingVertical: SPACE.m, borderRadius: RADIUS.pill },
});

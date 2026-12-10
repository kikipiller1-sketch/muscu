import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RADIUS, SPACE, useColors } from './theme';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

/** Petit message de confirmation en bas de l'écran, avec un bouton facultatif (« Annuler »). */
export function useToast() {
  const [state, setState] = useState<{ message: string; action?: ToastAction } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const show = (message: string, action?: ToastAction) => {
    setState({ message, action });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(null), action ? 5000 : 2200);
  };
  const hide = () => setState(null);
  return { message: state?.message ?? null, action: state?.action, show, hide };
}

export function Toast({ message, action, onHide }: { message: string | null; action?: ToastAction; onHide?: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + SPACE.l }]} accessibilityLiveRegion="polite">
      <View style={[styles.toast, { backgroundColor: c.ink }]}>
        <Text style={{ color: c.bg, fontSize: 15, fontWeight: '600', flexShrink: 1 }}>{message}</Text>
        {action ? (
          <Pressable
            onPress={() => {
              action.onPress();
              onHide?.();
            }}
            accessibilityRole="button"
            hitSlop={10}>
            <Text style={{ color: c.scheme === 'dark' ? c.primary : '#FF8A98', fontSize: 15, fontWeight: '700' }}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: SPACE.l, right: SPACE.l, alignItems: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: SPACE.l, paddingHorizontal: SPACE.l, paddingVertical: SPACE.m, borderRadius: RADIUS.pill },
});

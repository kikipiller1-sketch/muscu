import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RADIUS, SPACE, useColors } from './theme';

/** Choix unique parmi des étiquettes, en pastilles qui passent à la ligne. */
export function Choice<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: Record<T, string>;
  value: T;
  onChange: (v: T) => void;
}) {
  const c = useColors();
  return (
    <View style={{ marginBottom: SPACE.xl, gap: SPACE.s }}>
      <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600', paddingHorizontal: SPACE.xs }}>{title}</Text>
      <View style={styles.wrap}>
        {(Object.keys(options) as T[]).map((k) => {
          const on = k === value;
          return (
            <Pressable
              key={k}
              onPress={() => onChange(k)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.chip, { backgroundColor: on ? c.primary : c.surface }]}>
              <Text style={{ color: on ? c.onPrimary : c.ink, fontSize: 15 }}>{options[k]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  chip: { paddingHorizontal: SPACE.m, paddingVertical: SPACE.s + 2, borderRadius: RADIUS.pill },
});

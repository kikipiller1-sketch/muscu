import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Program, ProgramDay } from '@/domain/types';
import { weekStrip } from '@/domain/week';
import { useHistory } from '@/store/history';
import { useNow } from './hooks';
import { Icon } from './kit';
import { RADIUS, SPACE, useColors } from './theme';

/** La semaine en un coup d'œil : jours faits depuis lundi (✓) et prochain jour de la rotation. */
export function WeekStrip({ program, onPressDay, onSurface = false }: { program: Program; onPressDay?: (day: ProgramDay) => void; onSurface?: boolean }) {
  const c = useColors();
  const sessions = useHistory((s) => s.sessions);
  const now = useNow(60_000);
  const strip = weekStrip(program, sessions, now);
  if (strip.length === 0) return null;
  const idle = onSurface ? c.fill : c.surface;
  return (
    <View style={styles.row}>
      {strip.map(({ day, done, next }) => (
        <Pressable
          key={day.id}
          onPress={onPressDay ? () => onPressDay(day) : undefined}
          disabled={!onPressDay}
          accessibilityRole={onPressDay ? 'button' : 'text'}
          accessibilityLabel={`${day.name}${done ? ', fait cette semaine' : ''}${next ? ', prochaine séance' : ''}`}
          style={[styles.pill, { backgroundColor: next ? c.primaryTint : idle, borderColor: next ? c.primary : 'transparent' }]}>
          {done ? <Icon name="checkmark" size={14} color={c.greenText} glyph="✓" /> : null}
          <Text style={{ color: next ? c.primaryText : done ? c.ink : c.muted, fontSize: 14, fontWeight: next ? '700' : '500' }} numberOfLines={1}>
            {day.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: SPACE.m, paddingVertical: 6, borderRadius: RADIUS.pill, borderWidth: 1.5 },
});

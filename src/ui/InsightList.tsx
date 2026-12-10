import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Insight, InsightKind } from '@/domain/insights';
import { useInsightsStore } from '@/store/insights';
import { applyInsightAction } from './insightActions';
import { Button, Icon, Muted } from './kit';
import { SPACE, useColors } from './theme';
import type { ToastAction } from './Toast';

const ICON: Record<InsightKind, { sf: 'battery.25' | 'scalemass' | 'chart.line.flattrend.xyaxis' | 'figure.strengthtraining.traditional' | 'fork.knife' | 'calendar' | 'square.and.pencil'; glyph: string }> = {
  fatigue: { sf: 'battery.25', glyph: '◔' },
  poids: { sf: 'scalemass', glyph: '⚖' },
  stagnation: { sf: 'chart.line.flattrend.xyaxis', glyph: '→' },
  equilibre: { sf: 'figure.strengthtraining.traditional', glyph: '⚖' },
  proteines: { sf: 'fork.knife', glyph: '•' },
  regularite: { sf: 'calendar', glyph: '▦' },
  journal: { sf: 'square.and.pencil', glyph: '✎' },
};

const WEEK = 7 * 86_400_000;

/** Liste de conseils du bilan. `max` limite le nombre affiché (lien vers Progrès pour le reste). */
export function InsightList({
  insights,
  max,
  onToast,
}: {
  insights: Insight[];
  max?: number;
  onToast: (message: string, action?: ToastAction) => void;
}) {
  const c = useColors();
  const shown = max ? insights.slice(0, max) : insights;
  const more = insights.length - shown.length;

  return (
    <View>
      {shown.map((i, idx) => (
        <View key={i.id} style={[styles.item, idx > 0 && { borderTopColor: c.line, borderTopWidth: StyleSheet.hairlineWidth }]}>
          <View style={styles.head}>
            <Icon name={ICON[i.kind].sf} size={20} color={c.muted} glyph={ICON[i.kind].glyph} />
            <Text style={[styles.title, { color: c.ink }]}>{i.title}</Text>
          </View>
          <Muted style={{ marginLeft: 20 + SPACE.s }}>{i.text}</Muted>
          <View style={styles.actions}>
            {i.actions.map((a) => (
              <Button
                key={a.type + a.label}
                label={a.label}
                kind="secondary"
                onPress={() => {
                  const done = applyInsightAction(i, a);
                  if (done) onToast(done.message, { label: 'Annuler', onPress: done.undo });
                }}
              />
            ))}
            <Pressable
              onPress={() => {
                useInsightsStore.getState().dismiss(i.id, Date.now() + WEEK);
                onToast('Masqué pendant 7 jours', { label: 'Annuler', onPress: () => useInsightsStore.getState().undismiss(i.id) });
              }}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.later}>
              <Text style={{ color: c.muted, fontSize: 15 }}>Plus tard</Text>
            </Pressable>
          </View>
        </View>
      ))}
      {more > 0 ? (
        <Pressable onPress={() => router.push('/progres')} accessibilityRole="button" style={[styles.more, { borderTopColor: c.line }]}>
          <Text style={{ color: c.primaryText, fontSize: 15, fontWeight: '600' }}>
            Voir {more === 1 ? 'l’autre conseil' : `les ${more} autres conseils`}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { padding: SPACE.l, gap: SPACE.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  title: { fontSize: 16, fontWeight: '600', flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.s, marginTop: SPACE.s, marginLeft: 20 + SPACE.s },
  later: { paddingHorizontal: SPACE.s, paddingVertical: SPACE.s },
  more: { padding: SPACE.l, borderTopWidth: StyleSheet.hairlineWidth },
});

import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { EQUIPMENT_LABEL, EXERCISES, findExercise, MUSCLE_LABEL, normalize } from '@/domain/exercises';
import { swapExercise } from '@/domain/insights';
import { lightFactor } from '@/domain/lightWeek';
import { addBlock, updateBlock } from '@/domain/programEdit';
import { addExercise, replaceExercise } from '@/domain/session';
import type { Exercise, Muscle } from '@/domain/types';
import { useActive } from '@/store/active';
import { useHistory } from '@/store/history';
import { useInsightsStore } from '@/store/insights';
import { usePrograms } from '@/store/programs';
import { Button } from '@/ui/kit';
import { RADIUS, SPACE, useColors } from '@/ui/theme';

type Params = {
  mode: 'day' | 'day-replace' | 'session' | 'session-replace' | 'swap';
  programId?: string;
  dayId?: string;
  blockId?: string;
  exIdx?: string;
  exerciseId?: string;
};

/** Facteur de charge du moment (semaine légère en cours ou non). */
function currentLightFactor(exerciseId: string): number {
  return lightFactor(useInsightsStore.getState().lightWeeks, exerciseId, Date.now());
}

export default function ExercisePicker() {
  const c = useColors();
  const params = useLocalSearchParams<Params>();
  const custom = usePrograms((s) => s.customExercises);
  const [query, setQuery] = useState('');
  const swapping = params.mode === 'swap' && params.exerciseId ? findExercise(params.exerciseId, custom) : undefined;
  const [muscle, setMuscle] = useState<Muscle | null>(swapping?.muscle ?? null);

  const list = useMemo(() => {
    const q = normalize(query);
    return [...custom, ...EXERCISES]
      .filter((e) => (!muscle || e.muscle === muscle) && (!q || normalize(`${e.name} ${MUSCLE_LABEL[e.muscle]}`).includes(q)))
      .sort((a, b) => Number(!!b.custom) - Number(!!a.custom) || a.name.localeCompare(b.name, 'fr'));
  }, [custom, query, muscle]);

  const pick = (ex: Exercise) => {
    const history = useHistory.getState().sessions;
    const factor = currentLightFactor(ex.id);
    const { programId, dayId, blockId } = params;
    if (params.mode === 'day' && programId && dayId) {
      usePrograms.getState().update(programId, (p) => addBlock(p, dayId, ex.id, ex.compound));
    } else if (params.mode === 'day-replace' && programId && dayId && blockId) {
      usePrograms.getState().update(programId, (p) => updateBlock(p, dayId, blockId, { exerciseId: ex.id }));
    } else if (params.mode === 'session') {
      useActive.getState().edit((s) => addExercise(s, ex, history, factor));
    } else if (params.mode === 'session-replace' && params.exIdx !== undefined) {
      useActive.getState().edit((s) => replaceExercise(s, Number(params.exIdx), ex, history, factor));
    } else if (params.mode === 'swap' && params.exerciseId) {
      const active = usePrograms.getState().activeProgramId;
      if (active) usePrograms.getState().update(active, (p) => swapExercise(p, params.exerciseId!, ex.id));
    }
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ padding: SPACE.l, paddingBottom: SPACE.s, gap: SPACE.m }}>
        {swapping ? (
          <Text style={{ color: c.muted, fontSize: 15 }}>Remplace « {swapping.name} » partout dans ton programme.</Text>
        ) : null}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher (ex. développé, curl)"
          placeholderTextColor={c.muted}
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={[styles.search, { backgroundColor: c.fill, color: c.ink }]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: SPACE.s }}>
          {[null, ...(Object.keys(MUSCLE_LABEL) as Muscle[])].map((m) => {
            const on = m === muscle;
            return (
              <Pressable
                key={m ?? 'all'}
                onPress={() => setMuscle(m)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.chip, { backgroundColor: on ? c.blue : c.fill }]}>
                <Text style={{ color: on ? c.onBlue : c.ink, fontSize: 14 }}>{m ? MUSCLE_LABEL[m] : 'Tous'}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: SPACE.l, paddingBottom: 48 }}
        ListEmptyComponent={<Text style={{ color: c.muted, padding: SPACE.l }}>Aucun exercice ne correspond. Crée-le ci-dessous.</Text>}
        ListFooterComponent={
          <Button
            label="Créer un exercice"
            kind="plain"
            onPress={() => router.push({ pathname: '/exercice-nouveau', params: { name: query } })}
            style={{ marginTop: SPACE.m }}
          />
        }
        renderItem={({ item, index }) => (
          <Pressable
            onPress={() => pick(item)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.item,
              { backgroundColor: pressed ? c.fill : c.surface },
              index === 0 && styles.first,
              index === list.length - 1 && styles.last,
              index < list.length - 1 && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth },
            ]}>
            <Text style={{ color: c.ink, fontSize: 16 }}>{item.name}</Text>
            <Text style={{ color: c.muted, fontSize: 13, marginTop: 2 }}>
              {MUSCLE_LABEL[item.muscle]} · {EQUIPMENT_LABEL[item.equipment]}
              {item.custom ? ' · perso' : ''}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { borderRadius: RADIUS.control, paddingHorizontal: SPACE.m, paddingVertical: SPACE.m, fontSize: 16 },
  chip: { paddingHorizontal: SPACE.m, paddingVertical: SPACE.s, borderRadius: RADIUS.pill },
  item: { paddingHorizontal: SPACE.l, paddingVertical: SPACE.m },
  first: { borderTopLeftRadius: RADIUS.group, borderTopRightRadius: RADIUS.group },
  last: { borderBottomLeftRadius: RADIUS.group, borderBottomRightRadius: RADIUS.group },
});

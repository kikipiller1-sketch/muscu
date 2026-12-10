import { router, Stack, useLocalSearchParams, useSegments } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { tipsFor } from '@/anim';
import { formatDateFr } from '@/domain/dates';
import { EQUIPMENT_LABEL, EXERCISES, findExercise, MUSCLE_LABEL } from '@/domain/exercises';
import { exerciseHistory, exerciseRecords } from '@/domain/stats';
import { useHistory } from '@/store/history';
import { usePrograms } from '@/store/programs';
import { LineChart } from '@/ui/charts';
import { ExerciseAnim } from '@/ui/ExerciseAnim';
import { Empty, formatNumber, Row, Screen, Section, Segmented } from '@/ui/kit';
import { RADIUS, SPACE, useColors } from '@/ui/theme';

type Measure = 'weight' | 'e1rm' | 'volume';

export default function ExerciseSheet() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  // Ouverte en fenêtre (depuis une séance) : les autres fiches s'ouvrent aussi en fenêtre.
  const inModal = useSegments()[0] === 'fiche';
  const sessions = useHistory((s) => s.sessions);
  const custom = usePrograms((s) => s.customExercises);
  const [measure, setMeasure] = useState<Measure>('weight');
  const ex = findExercise(id, custom);
  const history = exerciseHistory(id, sessions);
  const records = exerciseRecords(id, sessions);
  const name = ex?.name ?? sessions.flatMap((s) => s.exercises).find((e) => e.exerciseId === id)?.exerciseName ?? 'Exercice';

  const pick = (p: (typeof history)[number]) => (measure === 'weight' ? p.bestWeight : measure === 'e1rm' ? p.bestE1rm : p.volume);
  const unitLabel = measure === 'volume' ? 'kg soulevés' : 'kg';
  const tips = ex ? tipsFor(ex) : [];
  const others = ex ? EXERCISES.filter((e) => e.muscle === ex.muscle && e.id !== ex.id).slice(0, 6) : [];
  const animWidth = Math.min(Math.min(width, 640) - SPACE.l * 4, 340);

  return (
    <Screen title={name} subtitle={ex ? `${MUSCLE_LABEL[ex.muscle]} · ${EQUIPMENT_LABEL[ex.equipment]}` : undefined}>
      <Stack.Screen options={{ title: '' }} />
      {ex ? (
        <View style={[styles.stage, { backgroundColor: c.surface }]}>
          <ExerciseAnim exercise={ex} width={animWidth} />
        </View>
      ) : null}
      {tips.length > 0 ? (
        <Section title="Points clés">
          <View style={{ padding: SPACE.l, gap: SPACE.m }}>
            {tips.map((t) => (
              <View key={t} style={styles.tip}>
                <View style={[styles.dot, { backgroundColor: c.primary }]} />
                <Text style={{ color: c.ink, fontSize: 16, lineHeight: 22, flex: 1 }}>{t}</Text>
              </View>
            ))}
          </View>
        </Section>
      ) : null}
      {history.length === 0 ? (
        <Section title="Ta progression">
          <Empty title="Pas encore de séance" text="Termine une séance avec cet exercice pour suivre tes charges ici." />
        </Section>
      ) : (
        <>
          <View style={{ marginBottom: SPACE.l }}>
            <Segmented
              options={[
                { value: 'weight' as Measure, label: 'Charge max' },
                { value: 'e1rm' as Measure, label: '1RM estimé' },
                { value: 'volume' as Measure, label: 'Volume' },
              ]}
              value={measure}
              onChange={setMeasure}
            />
          </View>
          <Section>
            <View style={{ padding: SPACE.l }}>
              <LineChart
                label={`${name}, ${measure === 'weight' ? 'charge maximale' : measure === 'e1rm' ? '1RM estimé' : 'volume'} par séance`}
                points={history.map((p) => ({ x: p.date, y: Math.round(pick(p) * 10) / 10 }))}
                formatY={(n) => `${formatNumber(n, 1)} ${unitLabel}`}
                formatX={(x) => formatDateFr(x)}
              />
            </View>
          </Section>
          {records ? (
            <Section title="Records">
              <Row title="Charge la plus lourde" detail={`${formatNumber(records.maxWeight.weight)} kg × ${records.maxWeight.reps}`} subtitle={formatDateFr(records.maxWeight.date)} />
              <Row title="1RM estimé" detail={`${formatNumber(records.bestE1rm.value, 1)} kg`} subtitle={`${formatDateFr(records.bestE1rm.date)} · formule d’Epley`} />
              <Row title="Plus gros volume" detail={`${Math.round(records.maxVolume.value)} kg`} subtitle={formatDateFr(records.maxVolume.date)} last />
            </Section>
          ) : null}
          <Section title="Dernières séances">
            {[...history]
              .reverse()
              .slice(0, 10)
              .map((p, i, list) => {
                const s = sessions.find((x) => x.endedAt === p.date);
                const sets = s?.exercises.filter((e) => e.exerciseId === id).flatMap((e) => e.sets) ?? [];
                return <Row key={p.date} title={formatDateFr(p.date)} subtitle={sets.map((x) => `${formatNumber(x.weight)} × ${x.reps}`).join(' · ')} last={i === list.length - 1} />;
              })}
          </Section>
        </>
      )}
      {others.length > 0 ? (
        <Section title={`Autres exercices pour les ${MUSCLE_LABEL[ex!.muscle].toLowerCase()}`}>
          {others.map((o, i) => (
            <Pressable
              key={o.id}
              onPress={() => router.push({ pathname: inModal ? '/fiche/[id]' : '/exercice/[id]', params: { id: o.id } })}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.other,
                pressed && { backgroundColor: c.fill },
                i < others.length - 1 && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth },
              ]}>
              <ExerciseAnim exercise={o} width={56} still />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.ink, fontSize: 16 }}>{o.name}</Text>
                <Text style={{ color: c.muted, fontSize: 13, marginTop: 2 }}>{EQUIPMENT_LABEL[o.equipment]}</Text>
              </View>
            </Pressable>
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.group, alignItems: 'center', paddingVertical: SPACE.l, marginBottom: SPACE.xl },
  tip: { flexDirection: 'row', gap: SPACE.m, alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 7 },
  other: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m, paddingHorizontal: SPACE.m, paddingVertical: SPACE.s },
});

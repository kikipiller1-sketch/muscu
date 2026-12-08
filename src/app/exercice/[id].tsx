import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { formatDateFr } from '@/domain/dates';
import { findExercise, MUSCLE_LABEL } from '@/domain/exercises';
import { exerciseHistory, exerciseRecords } from '@/domain/stats';
import { useHistory } from '@/store/history';
import { usePrograms } from '@/store/programs';
import { LineChart } from '@/ui/charts';
import { Empty, formatNumber, Row, Screen, Section, Segmented } from '@/ui/kit';
import { SPACE } from '@/ui/theme';

type Measure = 'weight' | 'e1rm' | 'volume';

export default function ExerciseProgress() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessions = useHistory((s) => s.sessions);
  const custom = usePrograms((s) => s.customExercises);
  const [measure, setMeasure] = useState<Measure>('weight');
  const ex = findExercise(id, custom);
  const history = exerciseHistory(id, sessions);
  const records = exerciseRecords(id, sessions);
  const name = ex?.name ?? sessions.flatMap((s) => s.exercises).find((e) => e.exerciseId === id)?.exerciseName ?? 'Exercice';

  const pick = (p: (typeof history)[number]) => (measure === 'weight' ? p.bestWeight : measure === 'e1rm' ? p.bestE1rm : p.volume);
  const unitLabel = measure === 'volume' ? 'kg soulevés' : 'kg';

  return (
    <Screen title={name} subtitle={ex ? MUSCLE_LABEL[ex.muscle] : undefined}>
      <Stack.Screen options={{ title: '' }} />
      {history.length === 0 ? (
        <Section>
          <Empty title="Pas encore de séance" text="Termine une séance avec cet exercice pour voir ta progression." />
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
    </Screen>
  );
}

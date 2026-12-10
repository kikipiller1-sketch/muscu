import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { findExercise } from '@/domain/exercises';
import type { Exercise, ProgramDay } from '@/domain/types';
import { usePrograms } from '@/store/programs';
import { ExerciseAnim } from './ExerciseAnim';
import { RADIUS, SPACE, useColors } from './theme';

const W = 96;

/** Les exercices d'un jour en silhouettes animées ; un appui ouvre la fiche. */
export function DayExercises({ day, bg }: { day: ProgramDay; bg: string }) {
  const c = useColors();
  const custom = usePrograms((s) => s.customExercises);
  const list = day.blocks.map((b) => findExercise(b.exerciseId, custom)).filter((e): e is Exercise => !!e);
  if (list.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: SPACE.s }} style={{ marginHorizontal: -SPACE.xs }}>
      {list.map((ex, i) => (
        <Pressable
          key={`${ex.id}${i}`}
          onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: ex.id } })}
          accessibilityRole="button"
          accessibilityLabel={`${ex.name}, voir la fiche`}
          style={({ pressed }) => [styles.card, { backgroundColor: bg, opacity: pressed ? 0.7 : 1 }]}>
          <ExerciseAnim exercise={ex} width={W} offset={i * 0.17} bg={bg} />
          <Text style={{ color: c.ink, fontSize: 13, lineHeight: 16 }} numberOfLines={2}>
            {ex.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { width: W + SPACE.m, padding: SPACE.xs + 2, paddingBottom: SPACE.s, borderRadius: RADIUS.control, gap: 2 },
});

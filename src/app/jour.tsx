import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EQUIPMENT_LABEL, findExercise } from '@/domain/exercises';
import { moveBlock, moveDay, removeBlock, removeDay, renameDay, updateBlock } from '@/domain/programEdit';
import type { Block } from '@/domain/types';
import { usePrograms } from '@/store/programs';
import { beginSession } from '@/ui/actions';
import { ask, confirm } from '@/ui/dialogs';
import { Button, Empty, formatRest, Muted, Screen, Section, Stepper } from '@/ui/kit';
import { SPACE, useColors } from '@/ui/theme';

export default function DayEditor() {
  const c = useColors();
  const { programId, dayId } = useLocalSearchParams<{ programId: string; dayId: string }>();
  const program = usePrograms((s) => s.programs.find((p) => p.id === programId));
  const custom = usePrograms((s) => s.customExercises);
  const update = usePrograms((s) => s.update);
  const [open, setOpen] = useState<string | null>(null);
  const day = program?.days.find((d) => d.id === dayId);

  if (!program || !day) {
    return (
      <Screen>
        <Empty title="Jour introuvable" />
      </Screen>
    );
  }
  const edit = (fn: Parameters<typeof update>[1]) => update(program.id, fn);
  const setBlock = (b: Block, patch: Partial<Block>) => edit((p) => updateBlock(p, day.id, b.id, patch));
  const index = program.days.findIndex((d) => d.id === day.id);

  return (
    <Screen title={day.name} subtitle={program.name}>
      <Stack.Screen options={{ title: '' }} />
      <Section title="Exercices">
        {day.blocks.length === 0 ? (
          <Empty title="Aucun exercice" text="Ajoute les exercices de ce jour, dans l'ordre où tu les fais." />
        ) : (
          day.blocks.map((b, i) => {
            const ex = findExercise(b.exerciseId, custom);
            const isOpen = open === b.id;
            return (
              <View key={b.id} style={i < day.blocks.length - 1 && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }}>
                <Pressable
                  onPress={() => setOpen(isOpen ? null : b.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                  style={({ pressed }) => [styles.head, pressed && { backgroundColor: c.fill }]}>
                  <Text style={[styles.index, { color: c.muted }]}>{i + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontSize: 16 }}>{ex?.name ?? 'Exercice supprimé'}</Text>
                    <Muted>
                      {b.sets} × {b.repsMin === b.repsMax ? b.repsMin : `${b.repsMin}–${b.repsMax}`} · repos {formatRest(b.restSec)}
                      {ex ? ` · ${EQUIPMENT_LABEL[ex.equipment]}` : ''}
                    </Muted>
                  </View>
                  <Text style={{ color: c.primaryText, fontSize: 15 }}>{isOpen ? 'Fermer' : 'Modifier'}</Text>
                </Pressable>
                {isOpen ? (
                  <View style={{ paddingHorizontal: SPACE.l, paddingBottom: SPACE.l, gap: SPACE.xs }}>
                    <Stepper label="Séries" value={b.sets} min={1} max={10} onChange={(v) => setBlock(b, { sets: v })} />
                    <Stepper label="Répétitions min." value={b.repsMin} min={1} max={50} onChange={(v) => setBlock(b, { repsMin: v, repsMax: Math.max(v, b.repsMax) })} />
                    <Stepper label="Répétitions max." value={b.repsMax} min={b.repsMin} max={50} onChange={(v) => setBlock(b, { repsMax: v })} />
                    <Stepper label="Repos" value={b.restSec} step={15} min={0} max={600} format={formatRest} onChange={(v) => setBlock(b, { restSec: v })} />
                    <View style={styles.tools}>
                      <Button label="Monter" kind="secondary" disabled={i === 0} onPress={() => edit((p) => moveBlock(p, day.id, b.id, -1))} style={{ flex: 1 }} />
                      <Button label="Descendre" kind="secondary" disabled={i === day.blocks.length - 1} onPress={() => edit((p) => moveBlock(p, day.id, b.id, 1))} style={{ flex: 1 }} />
                    </View>
                    <View style={styles.tools}>
                      <Button
                        label="Remplacer"
                        kind="secondary"
                        onPress={() => router.push({ pathname: '/exercices', params: { mode: 'day-replace', programId: program.id, dayId: day.id, blockId: b.id } })}
                        style={{ flex: 1 }}
                      />
                      <Button label="Retirer" kind="danger" onPress={() => edit((p) => removeBlock(p, day.id, b.id))} style={{ flex: 1 }} />
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </Section>
      <View style={{ gap: SPACE.s }}>
        <Button label="Ajouter un exercice" kind="secondary" big onPress={() => router.push({ pathname: '/exercices', params: { mode: 'day', programId: program.id, dayId: day.id } })} />
        <Button label="Démarrer ce jour" big disabled={day.blocks.length === 0} onPress={() => beginSession(program, day)} />
        <View style={styles.tools}>
          <Button label="Plus tôt" kind="plain" disabled={index === 0} onPress={() => edit((p) => moveDay(p, day.id, -1))} style={{ flex: 1 }} />
          <Button label="Plus tard" kind="plain" disabled={index === program.days.length - 1} onPress={() => edit((p) => moveDay(p, day.id, 1))} style={{ flex: 1 }} />
        </View>
        <Button
          label="Renommer le jour"
          kind="plain"
          onPress={async () => {
            const name = await ask('Nom du jour', day.name);
            if (name) edit((p) => renameDay(p, day.id, name));
          }}
        />
        <Button
          label="Supprimer le jour"
          kind="danger"
          onPress={async () => {
            if (await confirm('Supprimer ce jour ?', `« ${day.name} » et ses exercices seront retirés du programme.`, 'Supprimer', true)) {
              edit((p) => removeDay(p, day.id));
              router.back();
            }
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m, paddingHorizontal: SPACE.l, paddingVertical: SPACE.m },
  index: { width: 18, fontSize: 15, fontVariant: ['tabular-nums'] },
  tools: { flexDirection: 'row', gap: SPACE.s, marginTop: SPACE.xs },
});

import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { findExercise } from '@/domain/exercises';
import { GOAL_LABEL } from '@/domain/program';
import { addDay } from '@/domain/programEdit';
import { usePrograms } from '@/store/programs';
import { beginSession } from '@/ui/actions';
import { ask, confirm } from '@/ui/dialogs';
import { Button, Empty, Muted, Row, Screen, Section } from '@/ui/kit';
import { SPACE } from '@/ui/theme';

export default function ProgramEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const program = usePrograms((s) => s.programs.find((p) => p.id === id));
  const activeId = usePrograms((s) => s.activeProgramId);
  const custom = usePrograms((s) => s.customExercises);
  const { update, remove, setActive } = usePrograms.getState();

  if (!program) {
    return (
      <Screen>
        <Empty title="Programme introuvable" text="Il a peut-être été supprimé." />
      </Screen>
    );
  }

  const rename = async () => {
    const name = await ask('Nom du programme', program.name);
    if (name?.trim()) update(program.id, (p) => ({ ...p, name: name.trim() }));
  };

  const del = async () => {
    if (await confirm('Supprimer ce programme ?', 'Tes séances passées restent dans l’historique.', 'Supprimer', true)) {
      remove(program.id);
      router.back();
    }
  };

  return (
    <Screen title={program.name} subtitle={[program.goal ? GOAL_LABEL[program.goal] : 'Programme perso', program.id === activeId ? 'programme suivi' : null].filter(Boolean).join(' · ')}>
      <Stack.Screen options={{ title: '' }} />
      <Section title="Jours, dans l'ordre de la rotation">
        {program.days.length === 0 ? (
          <Empty title="Aucun jour" text="Ajoute un jour puis ses exercices." />
        ) : (
          program.days.map((d, i) => (
            <Row
              key={d.id}
              title={d.name}
              subtitle={
                d.blocks.length === 0
                  ? 'Aucun exercice'
                  : d.blocks.map((b) => findExercise(b.exerciseId, custom)?.name ?? 'Exercice supprimé').join(', ')
              }
              detail={d.blocks.length ? String(d.blocks.length) : undefined}
              onPress={() => router.push({ pathname: '/jour', params: { programId: program.id, dayId: d.id } })}
              onLongPress={() => beginSession(program, d)}
              last={i === program.days.length - 1}
            />
          ))
        )}
      </Section>
      <Muted style={{ marginTop: -SPACE.m, marginBottom: SPACE.xl, paddingHorizontal: SPACE.xs }}>
        Après une séance, l'appli te propose le jour suivant. Appui long sur un jour pour le démarrer tout de suite.
      </Muted>
      <View style={{ gap: SPACE.s }}>
        <Button label="Ajouter un jour" kind="secondary" onPress={() => update(program.id, addDay)} />
        {program.id !== activeId ? <Button label="Suivre ce programme" onPress={() => setActive(program.id)} /> : null}
        <Button label="Renommer" kind="plain" onPress={rename} />
        <Button label="Supprimer le programme" kind="danger" onPress={del} />
      </View>
    </Screen>
  );
}

import { router } from 'expo-router';
import { View } from 'react-native';

import { emptyProgram, GOAL_LABEL } from '@/domain/program';
import { usePrograms } from '@/store/programs';
import { ask } from '@/ui/dialogs';
import { Button, Empty, Icon, Row, Screen, Section } from '@/ui/kit';
import { SPACE, useColors } from '@/ui/theme';

export default function Programmes() {
  const c = useColors();
  const programs = usePrograms((s) => s.programs);
  const activeId = usePrograms((s) => s.activeProgramId);
  const add = usePrograms((s) => s.add);

  const createEmpty = async () => {
    const name = await ask('Nom du programme', 'Mon programme');
    if (name === null) return;
    const p = emptyProgram(name.trim() || 'Mon programme', 3);
    add(p, programs.length === 0);
    router.push({ pathname: '/programme/[id]', params: { id: p.id } });
  };

  return (
    <Screen tab title="Programme">
      {programs.length === 0 ? (
        <Section>
          <Empty
            title="Aucun programme"
            text="Laisse l'appli en proposer un selon ton objectif et tes jours disponibles, ou crée le tien exercice par exercice."
          />
        </Section>
      ) : (
        <Section title="Mes programmes">
          {programs.map((p, i) => (
            <Row
              key={p.id}
              title={p.name}
              subtitle={[p.goal ? GOAL_LABEL[p.goal] : null, `${p.days.length} jour${p.days.length > 1 ? 's' : ''}`, p.id === activeId ? 'programme suivi' : null]
                .filter(Boolean)
                .join(' · ')}
              left={
                <Icon
                  name={p.id === activeId ? 'checkmark.circle.fill' : 'circle'}
                  color={p.id === activeId ? c.greenText : c.line}
                  size={22}
                  glyph={p.id === activeId ? '●' : '○'}
                />
              }
              onPress={() => router.push({ pathname: '/programme/[id]', params: { id: p.id } })}
              last={i === programs.length - 1}
            />
          ))}
        </Section>
      )}
      <View style={{ gap: SPACE.s }}>
        <Button label="Proposer un programme" big onPress={() => router.push('/generer')} />
        <Button label="Créer de zéro" kind="secondary" big onPress={createEmpty} />
      </View>
    </Screen>
  );
}
